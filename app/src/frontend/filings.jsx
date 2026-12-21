// Filings (a page in the service project's queues): every open filing by deadline, the regulator
// files they add up to, and the record of what a person submitted. Yield never files anything.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, Textfield, Label, Link,
  DynamicTable, EmptyState, FileCard, Toggle, Modal, ModalTransition, ModalHeader, ModalTitle, ModalBody, ModalFooter, LinkButton, xcss,
  useProductContext,
} from '@forge/react';
import { invoke, showFlag } from '@forge/bridge';
import { deskFilingsHref } from '../lib/links.js';

const card = xcss({
  padding: 'space.200',
  borderRadius: 'radius.medium',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
  backgroundColor: 'elevation.surface',
});

const fileBox = xcss({ width: '320px' });

function flag(title, description, type = 'success') {
  showFlag({ id: `yield-filings-${Date.now()}`, title, description, type, isAutoDismiss: true });
}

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
  'nhtsa-5day': "On NHTSA's web form",
  'nhtsa-monthly': "On NHTSA's web form",
  'dmv-collision': 'The NHTSA report, sent to the DMV',
};

function DueCell({ f }) {
  if (!f.due) return <Text color="color.text.subtle">No fixed date</Text>;
  const left = f.daysLeft ?? null; // counted on the server, in the desk's time zone
  const urgent = left != null && left <= 7 && !f.done;
  const when = left == null ? '' : left < 0 ? `${-left} days ago` : left === 0 ? 'today' : `in ${left} day${left === 1 ? '' : 's'}`;
  return (
    <Stack space="space.0">
      <Text color={urgent ? 'color.text.danger' : 'color.text'}>{shortDate(f.due.date)}</Text>
      <Text size="small" color="color.text.subtle">{when}</Text>
    </Stack>
  );
}

function sourceText(c) {
  if (c.state === 'needs-person') return c.note || 'A person fills this';
  if (c.state === 'not-applicable') return c.note || 'Not applicable';
  if (c.from === 'Entered by a person') {
    const was = c.original?.value ? `Yield prepared "${c.original.value}"` : null;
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
    flag('Row saved', `${res.filing.changed.length} column${res.filing.changed.length === 1 ? '' : 's'} updated; the CSV on ${filingKey} was replaced.`);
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
            <Text>{`Every column of the ${filing.fileName} row, with where its value came from. Fill the columns only a person can answer; Yield never guesses them.`}</Text>
            {filing.done ? <SectionMessage appearance="information"><Text>{`${filingKey} is done, so this row is what was submitted. To change it, reopen ${filingKey} in Jira first.`}</Text></SectionMessage> : (
              <Inline space="space.050" alignBlock="center">
                <Toggle id="edit-all" isChecked={editAll} onChange={() => setEditAll(!editAll)} />
                <Label labelFor="edit-all">Also edit the values Yield prepared</Label>
              </Inline>
            )}
            <DynamicTable
              head={{ cells: [{ key: 'c', content: 'Column', width: 30 }, { key: 'v', content: 'Value', width: 35 }, { key: 'f', content: 'Where it came from', width: 35 }] }}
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
        {filing && !filing.row ? <Text>This filing is made on the regulator's own form or portal; there is no template row.</Text> : null}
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
          <Text>{`Submit ${f.title} on the ${f.regulator}'s own portal first. Then enter the reference it gave you. This closes ${f.key} and notes the reference on it.`}</Text>
          {f.openCells ? <SectionMessage appearance="warning"><Text>{`${f.openCells} column${f.openCells === 1 ? '' : 's'} of the row still need a person. Check the row before you submit.`}</Text></SectionMessage> : null}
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
  const [includeDone, setIncludeDone] = useState(false);
  const [review, setReview] = useState(null);
  const [submit, setSubmit] = useState(null);

  const [retrying, setRetrying] = useState(false);

  const load = async (done = includeDone) => {
    let res;
    try {
      res = await invoke('listFilings', { includeDone: done });
    } catch (e) {
      setError('Yield did not answer in time. Try again in a moment.');
      return;
    }
    if (res?.error) { setError(res.error); return; }
    setError(null);
    setData(res);
  };
  useEffect(() => { load(); }, []);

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
  if (!data.projectKey) return <EmptyState header="Yield is not set up yet" description="An admin creates the report desk from Apps > Yield setup." />;
  if (data.elsewhere) {
    return (
      <EmptyState
        header={`Filings are in the ${data.projectKey} desk`}
        description={`Yield prepares filings from the reports in ${data.projectKey}. ${data.elsewhere} is another service project, so it has none.`}
        primaryAction={<LinkButton appearance="primary" href={deskFilingsHref(context?.extension?.location, data.elsewhere, data.projectKey)}>{`Open ${data.projectKey} filings`}</LinkButton>}
      />
    );
  }

  const rows = data.filings.map((f) => ({
    key: f.key,
    cells: [
      { key: f.due?.date || '9999', content: <DueCell f={f} /> },
      {
        key: f.title,
        content: (
          <Stack space="space.050">
            <Text weight="semibold">{f.title}</Text>
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Link href={`/browse/${f.key}`}>{f.key}</Link>
              {f.late ? <Lozenge appearance="danger">Late on arrival</Lozenge> : null}
              {f.done ? <Lozenge appearance="success">{f.submitted ? `Submitted · ${f.submitted.reference}` : 'Done'}</Lozenge> : null}
              {f.synthetic ? <Lozenge appearance="discovery">Synthetic data</Lozenge> : null}
            </Inline>
          </Stack>
        ),
      },
      { key: f.regulator, content: <Text>{f.regulator}</Text> },
      { key: f.parent || '', content: <Stack space="space.0"><Link href={`/browse/${f.parent}`}>{f.parent}</Link>{f.fleetId ? <Text size="small" color="color.text.subtle">{f.fleetId}</Text> : null}</Stack> },
      {
        key: String(f.openCells),
        content: f.template
          ? (f.openCells ? <Lozenge appearance="warning">{`${f.openCells} to fill`}</Lozenge> : <Lozenge appearance="success">Complete</Lozenge>)
          : <Text size="small" color="color.text.subtle">{NO_TEMPLATE[f.dutyId] || 'Prepared by a person'}</Text>,
      },
      {
        key: 'actions',
        content: (
          <Inline space="space.050">
            {f.template ? <Button spacing="compact" appearance={f.openCells && !f.done ? 'primary' : 'default'} onClick={() => setReview(f.key)}>Review row</Button> : null}
            {!f.done ? <Button spacing="compact" appearance={f.openCells ? 'default' : 'primary'} onClick={() => setSubmit(f)}>Record submission</Button> : null}
          </Inline>
        ),
      },
    ],
  }));

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Text>Regulatory filings prepared from reports, soonest deadline first. A person checks each row, submits it on the regulator's portal and records the reference here. Yield never files anything itself.</Text>
      </Stack>

      <Box xcss={card}>
        <Stack space="space.150">
          <Heading size="small" as="h2">Regulator files</Heading>
          <Text size="small" color="color.text.subtle">The files to upload to each regulator, built from the rows below: one per quarter for the quarterly reports and one per notice. Each uses the regulator's own column headers and file name.</Text>
          {data.packages.length ? (
            <Stack space="space.100">
              {data.packages.map((p) => (
                <Inline key={p.id} space="space.200" alignBlock="center" shouldWrap>
                  <Box xcss={fileBox}>
                    <FileCard
                      fileName={p.fileName}
                      fileType="text/csv"
                      onDownload={async () => {
                        const res = await invoke('exportPackage', { packageId: p.id });
                        if (res?.error) { flag('Export failed', res.error, 'error'); return undefined; }
                        flag(`Downloaded ${res.fileName}`, `${res.rows} row${res.rows === 1 ? '' : 's'}${res.openCells ? `; ${res.openCells} cells still need a person` : ''}.`, res.openCells ? 'warning' : 'success');
                        return new Blob([res.csv], { type: 'text/csv' });
                      }}
                    />
                  </Box>
                  <Stack space="space.0">
                    <Text weight="medium">{`${p.name}, ${p.label}`}</Text>
                    <Text size="small" color="color.text.subtle">{[`${p.filings.length} filing${p.filings.length === 1 ? '' : 's'}`, p.due?.label].filter(Boolean).join(' · ')}</Text>
                    <Text size="small" color={p.openCells ? 'color.text.warning' : 'color.text.subtle'}>{p.openCells ? `${p.openCells} cell${p.openCells === 1 ? '' : 's'} still need a person` : 'Every cell filled'}</Text>
                  </Stack>
                </Inline>
              ))}
            </Stack>
          ) : <Text color="color.text.subtle">No template rows yet.</Text>}
        </Stack>
      </Box>

      <Stack space="space.100">
        <Inline spread="space-between" alignBlock="center">
          <Heading size="small" as="h2">{includeDone ? 'All filings' : 'Open filings'}</Heading>
          <Inline space="space.050" alignBlock="center">
            <Label labelFor="done">Show submitted</Label>
            <Toggle id="done" isChecked={includeDone} onChange={() => { const v = !includeDone; setIncludeDone(v); load(v); }} />
          </Inline>
        </Inline>
        {rows.length ? (
          <DynamicTable
            head={{
              cells: [
                { key: 'due', content: 'Due', isSortable: true, width: 12 },
                { key: 'filing', content: 'Filing', isSortable: true, width: 34 },
                { key: 'reg', content: 'Regulator', isSortable: true, width: 10 },
                { key: 'report', content: 'Report', width: 12 },
                { key: 'row', content: 'Row', width: 12 },
                { key: 'act', content: '', width: 20 },
              ],
            }}
            rows={rows}
            rowsPerPage={20}
          />
        ) : (
          <EmptyState header="No open filings" description="Filings appear here when someone creates them from a report's panel." />
        )}
      </Stack>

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
