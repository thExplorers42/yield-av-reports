// Filings (a page in the service project's queues): every open filing by deadline, the regulator
// files they add up to, and the record of what a person submitted. Yield never files anything.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, Textfield, Label, Link,
  DynamicTable, EmptyState, FileCard, Toggle, Modal, ModalTransition, ModalHeader, ModalTitle, ModalBody, ModalFooter, xcss,
} from '@forge/react';
import { invoke, showFlag } from '@forge/bridge';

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

function daysLeft(due) {
  if (!due?.date) return null;
  const today = new Date();
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const [y, m, d] = due.date.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - t) / 86400000);
}

function DueCell({ f }) {
  if (!f.due) return <Text color="color.text.subtle">No fixed date</Text>;
  const left = daysLeft(f.due);
  const urgent = left != null && left <= 7 && !f.done;
  const when = left == null ? '' : left < 0 ? `${-left} days ago` : left === 0 ? 'today' : `in ${left} day${left === 1 ? '' : 's'}`;
  return (
    <Stack space="space.0">
      <Text color={urgent ? 'color.text.danger' : 'color.text'}>{f.due.date}</Text>
      <Text size="small" color="color.text.subtle">{when}</Text>
    </Stack>
  );
}

function RowReview({ filingKey, onClose, onSaved }) {
  const [filing, setFiling] = useState(null);
  const [values, setValues] = useState({});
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
            <DynamicTable
              head={{ cells: [{ key: 'c', content: 'Column', width: 30 }, { key: 'v', content: 'Value', width: 35 }, { key: 'f', content: 'Where it came from', width: 35 }] }}
              rows={filing.row.map((c, i) => ({
                key: `r${i}`,
                cells: [
                  { key: 'c', content: <Text size="small">{c.column}</Text> },
                  {
                    key: 'v',
                    content: c.state === 'needs-person' || c.column in values
                      ? <Textfield isCompact value={values[c.column] ?? c.value} placeholder="A person fills this" isDisabled={Boolean(filing.submitted)} onChange={(e) => setValues({ ...values, [c.column]: e.target.value })} />
                      : <Text>{c.value === '' ? '(blank)' : c.value}</Text>,
                  },
                  { key: 'f', content: <Text size="small" color={c.state === 'needs-person' ? 'color.text.warning' : 'color.text.subtle'}>{c.state === 'needs-person' ? (c.note || 'A person must fill this') : (c.from || c.note || '')}</Text> },
                ],
              }))}
            />
          </Stack>
        ) : null}
        {filing && !filing.row ? <Text>This filing is made on the regulator's own form or portal; there is no template row.</Text> : null}
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Close</Button>
        {filing?.row && !filing.submitted ? <LoadingButton appearance="primary" isLoading={busy} isDisabled={!Object.keys(values).length} onClick={save}>Save row</LoadingButton> : null}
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
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [includeDone, setIncludeDone] = useState(false);
  const [review, setReview] = useState(null);
  const [submit, setSubmit] = useState(null);

  const load = async (done = includeDone) => {
    const res = await invoke('listFilings', { includeDone: done });
    if (res?.error) { setError(res.error); return; }
    setError(null);
    setData(res);
  };
  useEffect(() => { load(); }, []);

  if (error) return <SectionMessage appearance="error" title="Filings could not load"><Text>{error}</Text></SectionMessage>;
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading filings</Text></Inline>;
  if (!data.projectKey) return <EmptyState header="Yield is not set up yet" description="An admin creates the report desk from Apps > Yield setup." />;

  const rows = data.filings.map((f) => ({
    key: f.key,
    cells: [
      { key: f.due?.date || '9999', content: <DueCell f={f} /> },
      {
        key: f.title,
        content: (
          <Stack space="space.025">
            <Inline space="space.050" alignBlock="center" shouldWrap>
              <Link href={`/browse/${f.key}`}>{f.key}</Link>
              <Text weight="semibold">{f.title}</Text>
            </Inline>
            <Inline space="space.050" shouldWrap>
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
          : <Text size="small" color="color.text.subtle">Portal form</Text>,
      },
      {
        key: 'actions',
        content: (
          <Inline space="space.050">
            {f.template ? <Button spacing="compact" onClick={() => setReview(f.key)}>Review row</Button> : null}
            {!f.done ? <Button spacing="compact" appearance="primary" onClick={() => setSubmit(f)}>Record submission</Button> : null}
          </Inline>
        ),
      },
    ],
  }));

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading size="large" as="h1">Filings</Heading>
        <Text>Regulatory filings prepared from reports, soonest deadline first. A person checks each row, submits it on the regulator's portal and records the reference here. Yield never files anything itself.</Text>
      </Stack>

      <Box xcss={card}>
        <Stack space="space.150">
          <Heading size="small" as="h2">Regulator files</Heading>
          <Text size="small" color="color.text.subtle">One file per template and quarter, with the regulator's exact column headers and file name, built from the filings' rows.</Text>
          {data.packages.length ? (
            <Stack space="space.100">
              {data.packages.map((p) => (
                <Inline key={p.id} space="space.200" alignBlock="center" shouldWrap>
                  <Box xcss={fileBox}>
                    <FileCard
                      fileName={`${p.name} · ${p.label}.csv`}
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
                    <Text>{`${p.regulator} · ${p.filings.length} filing${p.filings.length === 1 ? '' : 's'}`}</Text>
                    <Text size="small" color={p.openCells ? 'color.text.warning' : 'color.text.subtle'}>{p.openCells ? `${p.openCells} cells still need a person` : 'Every cell filled'}</Text>
                    {p.due ? <Text size="small" color="color.text.subtle">{p.due.label}</Text> : null}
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
