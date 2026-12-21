// Filings (a page in the service project's queues): what is due and when, how much of each
// regulator's row is filled, the files to upload, and the record of what a person submitted.
import React, { useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, Textfield, Label, Link,
  DynamicTable, EmptyState, FileCard, Toggle, Modal, ModalTransition, ModalHeader, ModalTitle, ModalBody, ModalFooter, LinkButton,
  ProgressBar, Tabs, TabList, Tab, TabPanel, xcss, useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { deskFilingsHref } from '../lib/links.js';
import { DEADLINES_HEIGHT } from '../frame/draw.js';
import { card, Columns, flag, plural, useTour, TourCard, TourButton, Spot, Picture } from './kit.jsx';

const tabBody = xcss({ paddingBlockStart: 'space.200', width: '100%' });
const bar = xcss({ width: '120px' });

const TOUR = [
  { tab: 0, spot: 'deadlines', title: 'See what is due', text: 'Every filing created from a report, on its regulator\'s deadline.' },
  { tab: 0, spot: 'table', title: 'Finish the row', text: 'Review row shows every column and where its value came from. Fill the ones only a person can answer.' },
  { tab: 2, spot: 'files', title: 'Download the file', text: 'Rows are grouped into the file each regulator accepts, with its own headers and file name.' },
  { tab: 0, spot: 'table', title: 'Record the submission', text: 'After you submit on the regulator\'s portal, record its reference here to close the filing.' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function shortDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : String(iso);
}

// Where a prepared value came from, in words a person reads.
const FROM_WORDS = {
  'vehicle record': 'Vehicle record',
  'fleet registry': 'Fleet registry',
  'operator profile': 'Operator profile',
  reporter: "The reporter's words",
  report: 'The report',
  'report (geocoded)': 'Place named in the report',
  'report and vehicle record': 'The report and the vehicle record',
  'reporter address': "The reporter's address",
  default: 'Default',
  'template rule': "The template's rule",
};

const yesNoColumn = (c) => c.choices || (/\(Yes\/No\)/.test(c.column) ? ['Yes', 'No'] : null);

// Filings with no regulator template to fill: what the person does instead.
const NO_TEMPLATE = {
  'nhtsa-5day': 'NHTSA web form',
  'nhtsa-monthly': 'NHTSA web form',
  'dmv-collision': 'Copy of the NHTSA report',
};

/** "DMV vehicle immobilization (quarterly report row)" -> its name, and the part in brackets. */
function splitTitle(title) {
  const m = String(title).match(/^(.*?)(?: \((.*)\))?$/);
  return { name: m?.[1] || title, detail: m?.[2] ? m[2][0].toUpperCase() + m[2].slice(1) : null };
}

const leftText = (left) => (left == null ? '' : left < 0 ? `${plural(-left, 'day')} ago` : left === 0 ? 'Today' : `In ${plural(left, 'day')}`);

/** One group per date, for the timeline. */
function deadlineGroups(filings) {
  const byDate = new Map();
  for (const f of filings) {
    if (!f.due?.date) continue;
    if (!byDate.has(f.due.date)) byDate.set(f.due.date, { date: f.due.date, left: f.daysLeft, regulators: new Map() });
    const r = byDate.get(f.due.date).regulators;
    const reg = f.regulator.replace('California ', '');
    r.set(reg, (r.get(reg) || 0) + 1);
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).map((g) => ({
    date: g.date,
    label: shortDate(g.date).replace(/ \d{4}$/, ''),
    leftText: leftText(g.left),
    lines: [...g.regulators.entries()].map(([reg, count]) => `${reg}: ${plural(count, 'filing')}`),
    tone: g.left < 0 ? 'late' : g.left <= 7 ? 'soon' : 'open',
  }));
}

/** Today on the desk's calendar, worked back from a due date and the days left to it. */
function todayFrom(filings) {
  const f = filings.find((x) => x.due?.date && x.daysLeft != null);
  const t = f ? Date.parse(`${f.due.date}T00:00:00Z`) - f.daysLeft * 86400000 : Date.now();
  return new Date(t).toISOString().slice(0, 10);
}

function DueCell({ f }) {
  if (!f.due) return <Text color="color.text.subtle">No fixed date</Text>;
  const left = f.daysLeft ?? null; // counted on the server, in the desk's time zone
  return (
    <Stack space="space.025" alignInline="start">
      <Text>{shortDate(f.due.date)}</Text>
      {f.done || left == null ? null : left <= 7 ? <Lozenge appearance={left < 0 ? 'danger' : 'warning'}>{leftText(left)}</Lozenge> : <Text size="small" color="color.text.subtle">{leftText(left)}</Text>}
    </Stack>
  );
}

function RowCell({ f }) {
  if (!f.template) return <Text size="small" color="color.text.subtle">{NO_TEMPLATE[f.dutyId] || "Regulator's form"}</Text>;
  const filled = f.cells - f.openCells;
  return (
    <Stack space="space.075">
      <Text size="small">{f.openCells ? `${f.openCells} of ${f.cells} to fill` : 'Complete'}</Text>
      <Box xcss={bar}><ProgressBar ariaLabel={`${filled} of ${f.cells} columns filled`} value={f.cells ? filled / f.cells : 0} appearance={f.openCells ? 'default' : 'success'} /></Box>
    </Stack>
  );
}

function Figure({ label, value, note, tone }) {
  return (
    <Box xcss={card}>
      <Stack space="space.025">
        <Text size="small" color="color.text.subtle">{label}</Text>
        <Inline space="space.100" alignBlock="baseline" shouldWrap>
          <Heading size="medium" as="h3">{value}</Heading>
          {note ? <Text size="small" color={tone || 'color.text.subtle'}>{note}</Text> : null}
        </Inline>
      </Stack>
    </Box>
  );
}

function sourceText(c) {
  if (c.state === 'needs-person') return c.note || 'To fill';
  if (c.state === 'not-applicable') return c.note || 'Not applicable';
  if (c.from === 'Entered by a person') {
    const was = c.original?.value ? `Prepared value: "${c.original.value}"` : null;
    return ['Entered by a person', was].filter(Boolean).join(' · ');
  }
  return [FROM_WORDS[c.from] || c.from, c.note].filter(Boolean).join(' · ');
}

function RowReview({ filingKey, onClose, onSaved }) {
  const [filing, setFiling] = useState(null);
  const [values, setValues] = useState({});
  const [editAll, setEditAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    invoke('getFiling', { key: filingKey }).then((res) => (res?.error ? setError(res.error) : setFiling(res.filing)));
  }, [filingKey]);
  const save = async () => {
    setBusy(true);
    const res = await invoke('saveCells', { key: filingKey, values });
    setBusy(false);
    if (res?.error) { flag('Not saved', res.error, 'error'); return; }
    flag('Row saved', `${res.filing.changed.length} column${res.filing.changed.length === 1 ? '' : 's'} updated; the CSV on ${filingKey} is up to date.`);
    onSaved();
  };
  return (
    <Modal onClose={onClose} width="x-large">
      <ModalHeader><ModalTitle>{filing ? `${filing.title} · ${filingKey}` : filingKey}</ModalTitle></ModalHeader>
      <ModalBody>
        {error ? <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage> : null}
        {!filing && !error ? <Spinner /> : null}
        {filing?.row ? (
          <Stack space="space.100">
            <Text size="small" color="color.text.subtle">{filing.fileName}</Text>
            {filing.done ? <SectionMessage appearance="information"><Text>{`This row was submitted. Reopen ${filingKey} to change it.`}</Text></SectionMessage> : (
              <Inline space="space.050" alignBlock="center">
                <Toggle id="edit-all" isChecked={editAll} onChange={() => setEditAll(!editAll)} />
                <Label labelFor="edit-all">Edit prepared values</Label>
              </Inline>
            )}
            <DynamicTable
              head={{ cells: [{ key: 'c', content: 'Column', width: 30 }, { key: 'v', content: 'Value', width: 35 }, { key: 'f', content: 'Source', width: 35 }] }}
              rows={filing.row.map((c, i) => {
                const choices = yesNoColumn(c);
                const editable = !filing.done && (editAll || c.state === 'needs-person' || c.from === 'Entered by a person' || c.column in values);
                return {
                  key: `r${i}`,
                  cells: [
                    { key: 'c', content: <Text size="small">{c.column}</Text> },
                    {
                      key: 'v',
                      content: editable
                        ? <Textfield isCompact value={values[c.column] ?? c.value} placeholder={choices ? choices.join(' or ') : 'Not filled yet'} onChange={(e) => setValues({ ...values, [c.column]: e.target.value })} />
                        : <Text color={c.value === '' ? 'color.text.subtlest' : 'color.text'}>{c.value === '' ? 'Left blank' : c.value}</Text>,
                    },
                    {
                      key: 'f',
                      content: (
                        <Inline space="space.050" alignBlock="center" shouldWrap>
                          <Text size="small" color={c.state === 'needs-person' ? 'color.text.warning' : 'color.text.subtle'}>{sourceText(c)}</Text>
                          {c.original?.value && !filing.done && !(c.column in values) ? <Button spacing="compact" appearance="subtle" onClick={() => setValues({ ...values, [c.column]: c.original.value })}>Restore</Button> : null}
                        </Inline>
                      ),
                    },
                  ],
                };
              })}
            />
          </Stack>
        ) : null}
        {filing && !filing.row ? <Text>This filing is made on the regulator's own form.</Text> : null}
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Close</Button>
        {filing?.row && !filing.done ? <LoadingButton appearance="primary" isLoading={busy} isDisabled={!Object.keys(values).length} onClick={save}>Save row</LoadingButton> : null}
      </ModalFooter>
    </Modal>
  );
}

function SubmitModal({ f, onClose, onDone }) {
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const res = await invoke('markSubmitted', { key: f.key, reference: ref });
    setBusy(false);
    if (res?.error) { flag('Not recorded', res.error, 'error'); return; }
    flag('Submission recorded', `${f.key} is closed with reference ${ref}.`);
    onDone();
  };
  return (
    <Modal onClose={onClose}>
      <ModalHeader><ModalTitle>{`Record the ${f.regulator} submission`}</ModalTitle></ModalHeader>
      <ModalBody>
        <Stack space="space.100">
          <Text>{`Enter the reference from the ${f.regulator} portal. This closes ${f.key}.`}</Text>
          {f.openCells ? <SectionMessage appearance="warning"><Text>{`${plural(f.openCells, 'column')} of the row still to fill.`}</Text></SectionMessage> : null}
          <Label labelFor="ref">Regulator's reference</Label>
          <Textfield id="ref" value={ref} onChange={(e) => setRef(e.target.value)} />
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Cancel</Button>
        <LoadingButton appearance="primary" isLoading={busy} isDisabled={!ref.trim()} onClick={submit}>Record submission</LoadingButton>
      </ModalFooter>
    </Modal>
  );
}

function App() {
  const context = useProductContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(0);
  const [submitted, setSubmitted] = useState(null);
  const [review, setReview] = useState(null);
  const [submit, setSubmit] = useState(null);

  const [retrying, setRetrying] = useState(false);

  const load = async () => {
    let res;
    try {
      res = await invoke('listFilings', { includeDone: false });
    } catch (e) {
      setError('Which Car did not answer in time. Try again in a moment.');
      return;
    }
    if (res?.error) { setError(res.error); return; }
    setError(null);
    setData(res);
  };
  const loadSubmitted = async () => {
    const res = await invoke('listFilings', { includeDone: true }).catch(() => null);
    setSubmitted((res?.filings || []).filter((f) => f.done));
  };
  useEffect(() => { load(); }, []);
  const open = (i) => { setTab(i); if (i === 1) loadSubmitted(); };
  const tour = useTour(TOUR, Boolean(data?.projectKey && !data.elsewhere), (step) => setTab(step.tab));
  const picture = useMemo(() => (data?.filings?.length ? { kind: 'deadlines', data: { today: todayFrom(data.filings), groups: deadlineGroups(data.filings) } } : null), [data]);

  const retry = async () => {
    setRetrying(true);
    try { await load(); } finally { setRetrying(false); }
  };

  if (error) {
    return (
      <SectionMessage appearance="error" title="Filings could not load">
        <Stack space="space.100">
          <Text>{error}</Text>
          <Inline><LoadingButton isLoading={retrying} onClick={retry}>Try again</LoadingButton></Inline>
        </Stack>
      </SectionMessage>
    );
  }
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading filings</Text></Inline>;
  if (!data.projectKey) return <EmptyState header="Which Car is not set up yet" description="A Jira admin creates the report desk in Which Car setup." />;
  if (data.elsewhere) {
    return (
      <EmptyState
        header={`Filings are in the ${data.projectKey} desk`}
        description={`${data.elsewhere} has no vehicle reports.`}
        primaryAction={<LinkButton appearance="primary" href={deskFilingsHref(context?.extension?.location, data.elsewhere, data.projectKey)}>{`Open ${data.projectKey} filings`}</LinkButton>}
      />
    );
  }

  const rowOf = (f) => {
    const t = splitTitle(f.title);
    return {
      key: f.key,
      cells: [
        { key: f.due?.date || '9999', content: <DueCell f={f} /> },
        {
          key: f.title,
          content: (
            <Stack space="space.025">
              <Text weight="semibold">{t.name}</Text>
              <Inline space="space.100" alignBlock="center" shouldWrap>
                <Link href={`/browse/${f.key}`}>{f.key}</Link>
                {t.detail ? <Text size="small" color="color.text.subtle">{t.detail}</Text> : null}
                {f.late && !f.done ? <Lozenge appearance="danger">Late on arrival</Lozenge> : null}
              </Inline>
            </Stack>
          ),
        },
        { key: f.regulator, content: <Text>{f.regulator}</Text> },
        { key: f.parent || '', content: <Stack space="space.025"><Link href={`/browse/${f.parent}`}>{f.parent}</Link>{f.fleetId ? <Text size="small" color="color.text.subtle">{f.fleetId}</Text> : null}</Stack> },
        { key: String(f.openCells), content: f.done ? <Lozenge appearance="success">{f.submitted ? f.submitted.reference : 'Done'}</Lozenge> : <RowCell f={f} /> },
        {
          key: 'actions',
          content: (
            <Inline space="space.050" alignInline="end">
              {f.template ? <Button spacing="compact" appearance={f.openCells && !f.done ? 'primary' : 'default'} onClick={() => setReview(f.key)}>Review row</Button> : null}
              {!f.done ? <Button spacing="compact" onClick={() => setSubmit(f)}>Record submission</Button> : null}
            </Inline>
          ),
        },
      ],
    };
  };
  const table = (filings, last) => (
    <DynamicTable
      head={{
        cells: [
          { key: 'due', content: 'Due', isSortable: true, width: 12 },
          { key: 'filing', content: 'Filing', isSortable: true, width: 30 },
          { key: 'reg', content: 'Regulator', isSortable: true, width: 13 },
          { key: 'report', content: 'Report', width: 10 },
          { key: 'row', content: last, width: 13 },
          { key: 'act', content: '', width: 22 },
        ],
      }}
      rows={filings.map(rowOf)}
      rowsPerPage={20}
    />
  );
  const list = data.filings;
  const next = list.find((f) => f.due);
  const toFill = list.reduce((sum, f) => sum + f.openCells, 0);
  const overdue = list.filter((f) => f.late || f.daysLeft < 0).length;

  return (
    <Stack space="space.250">
      <Inline spread="space-between" alignBlock="center">
        <Text color="color.text.subtle">Regulatory filings created from vehicle reports</Text>
        <TourButton tour={tour} />
      </Inline>
      <TourCard tour={tour} />
      {list.length ? (
        <Spot tour={tour} name="deadlines">
          <Stack space="space.200">
            <Columns>
              <Figure label="Open filings" value={String(list.length)} />
              <Figure label="Next deadline" value={next ? shortDate(next.due.date).replace(/ \d{4}$/, '') : 'None'} note={next ? leftText(next.daysLeft) : null} tone={next?.daysLeft <= 7 ? 'color.text.warning' : undefined} />
              <Figure label="Columns to fill" value={String(toFill)} />
              <Figure label="Late" value={String(overdue)} tone="color.text.danger" />
            </Columns>
            {picture.data.groups.length ? <Picture picture={picture} height={DEADLINES_HEIGHT} /> : null}
          </Stack>
        </Spot>
      ) : null}

      <Tabs id="yield-filings" selected={tab} onChange={open}>
        <TabList>
          <Tab>{`Open (${list.length})`}</Tab>
          <Tab>Submitted</Tab>
          <Tab>{`Regulator files (${data.packages.length})`}</Tab>
        </TabList>
        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="table">
              {list.length ? table(list, 'Row') : <EmptyState header="No open filings" description="Create filings from a vehicle report and they appear here by deadline." primaryAction={<LinkButton appearance="primary" href={`/jira/servicedesk/projects/${data.projectKey}/queues`}>View reports</LinkButton>} />}
            </Spot>
          </Box>
        </TabPanel>
        <TabPanel>
          <Box xcss={tabBody}>
            {submitted === null ? <Spinner /> : submitted.length ? table(submitted, 'Reference') : <EmptyState header="Nothing submitted yet" description="Filings move here when their submission is recorded." />}
          </Box>
        </TabPanel>
        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="files">
              {data.packages.length ? (
                <Columns per={3} space="space.200">
                  {data.packages.map((p) => (
                    <Box key={p.id} xcss={card}>
                      <Stack space="space.150">
                        <Inline spread="space-between" alignBlock="center" space="space.100">
                          <Text weight="semibold">{p.name}</Text>
                          {p.openCells ? <Lozenge appearance="warning">{`${p.openCells} to fill`}</Lozenge> : <Lozenge appearance="success">Ready</Lozenge>}
                        </Inline>
                        <Text size="small" color="color.text.subtle">{[p.label, plural(p.filings.length, 'filing'), p.due?.label ? `due ${p.due.label}` : null].filter(Boolean).join(' · ')}</Text>
                        <FileCard
                          fileName={p.fileName}
                          fileType="text/csv"
                          onDownload={async () => {
                            const res = await invoke('exportPackage', { packageId: p.id });
                            if (res?.error) { flag('Export failed', res.error, 'error'); return undefined; }
                            flag(`Downloaded ${res.fileName}`, `${plural(res.rows, 'row')}${res.openCells ? `, ${plural(res.openCells, 'column')} still to fill` : ''}.`, res.openCells ? 'warning' : 'success');
                            return new Blob([res.csv], { type: 'text/csv' });
                          }}
                        />
                      </Stack>
                    </Box>
                  ))}
                </Columns>
              ) : <EmptyState header="No files yet" description="Each regulator's file is built from the open filings." />}
            </Spot>
          </Box>
        </TabPanel>
      </Tabs>

      <ModalTransition>
        {review ? <RowReview filingKey={review} onClose={() => setReview(null)} onSaved={() => { setReview(null); load(); }} /> : null}
        {submit ? <SubmitModal f={submit} onClose={() => setSubmit(null)} onDone={() => { setSubmit(null); load(); }} /> : null}
      </ModalTransition>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
