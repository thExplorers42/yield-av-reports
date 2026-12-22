// Which Car setup (Jira admin page): create the report desk, load the fleet, raise a first report.
// Every step can be run again safely.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Lozenge, Button, LoadingButton, SectionMessage, Textfield, TextArea, Label, Link, LinkButton,
  DynamicTable, EmptyState, List, ListItem, Tabs, TabList, Tab, TabPanel, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Text, card, flag, plural, useTour, TopLine, TourCard, Spot, Loading, Problem } from './kit.jsx';

// Form fields: full width on a narrow screen, never wider than the value needs.
const fieldS = xcss({ width: '100%', maxWidth: '120px' });
const fieldM = xcss({ width: '100%', maxWidth: '240px' });
const fieldL = xcss({ width: '100%', maxWidth: '320px' });
const tabBody = xcss({ paddingBlockStart: 'space.200', width: '100%' });
const reportRow = xcss({ paddingBlock: 'space.150', borderTopWidth: 'border.width', borderTopStyle: 'solid', borderTopColor: 'color.border' });

const TABS = ['desk', 'fleet', 'report', 'city', 'agent'];
const TOUR = [
  { tab: 'desk', spot: 'desk', title: 'Create the report desk', text: 'One click makes a service project with the request types reporters use.' },
  { tab: 'fleet', spot: 'fleet', title: 'Load the fleet', text: 'Vehicles and their events are what reports are matched against.' },
  { tab: 'report', spot: 'report', title: 'Raise a report', text: 'Pick one, open the new work item and look for the Which Car panel.' },
];

const NEXT = { desk: 'Create the report desk', fleet: 'Load the fleet', report: 'Raise your first report' };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-11-14T22:09:59" (San Francisco time, as 311 publishes it) -> "14 Nov 2026, 22:09".
function filedText(local) {
  const m = String(local || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${m[4]}:${m[5]}` : String(local || '');
}

const sentence = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const REPORTS = [
  { kind: 'golden', title: 'Blocked fire station', text: 'A fire captain reports a vehicle across the bay doors.' },
  { kind: 'crash', title: 'Crash with a cyclist', text: 'A member of the public reports an injury.' },
  { kind: 'notice', title: 'Police notice (OL 325)', text: 'An officer sends a Notice of AV Noncompliance.' },
];

function Card({ title, done, aside, children }) {
  return (
    <Box xcss={card}>
      <Stack space="space.200">
        <Inline spread="space-between" alignBlock="center" space="space.100">
          <Inline space="space.100" alignBlock="center">
            <Heading size="small" as="h2">{title}</Heading>
            {done ? <Lozenge appearance="success">Ready</Lozenge> : null}
          </Inline>
          {aside || null}
        </Inline>
        {children}
      </Stack>
    </Box>
  );
}

const VEHICLES_EXAMPLE = 'fleet_id,plate,vin,make,model,year\nCAR-001,8ABC123,,Acme,One,2026';
const STOPS_EXAMPLE = 'fleet_id,start,end,latitude,longitude,resolution,travel_lane,trip\nCAR-001,2026-12-20 14:03,2026-12-20 14:11,37.76046,-122.41513,field-technician,yes,empty';

/** The operator's own vehicles and stop log, pasted as CSV: preview first, then import. */
function ImportFleet({ counts, busy, call, onChange }) {
  const [vehicles, setVehicles] = useState('');
  const [stops, setStops] = useState('');
  const [preview, setPreview] = useState(null);
  const edit = (set) => (e) => { set(e.target.value); setPreview(null); };
  const has = counts.vehicles + counts.stops > 0;
  const load = async () => {
    const r = await call('import', 'runImport', { vehicles, stops });
    if (!r) return;
    flag('Import done', `${plural(r.vehicles, 'vehicle')}, ${plural(r.stops, 'stop')}.${r.matched.length ? ` Matched again: ${r.matched.join(', ')}.` : ''}`);
    setVehicles(''); setStops(''); setPreview(null);
    await onChange();
  };
  const remove = async () => {
    const r = await call('remove', 'removeImport');
    if (r) { flag('Imported rows removed', `${plural(r.vehicles, 'vehicle')}, ${plural(r.stops, 'stop')}.`); await onChange(); }
  };
  return (
    <Card title="Import your own fleet" aside={has ? <Text color="color.text.subtle">{`Imported: ${plural(counts.vehicles, 'vehicle')}, ${plural(counts.stops, 'stop')}`}</Text> : null}>
      <Text color="color.text.subtle">Paste rows from a spreadsheet or CSV file, with the column names on the first line. Times are San Francisco time.</Text>
      <Stack space="space.050">
        <Label labelFor="vehicles-csv">Vehicles</Label>
        <TextArea id="vehicles-csv" value={vehicles} placeholder={VEHICLES_EXAMPLE} minimumRows={3} isMonospaced onChange={edit(setVehicles)} />
      </Stack>
      <Stack space="space.050">
        <Label labelFor="stops-csv">Stop log</Label>
        <TextArea id="stops-csv" value={stops} placeholder={STOPS_EXAMPLE} minimumRows={3} isMonospaced onChange={edit(setStops)} />
      </Stack>
      {preview ? (
        <SectionMessage appearance={preview.problems.length ? 'warning' : 'success'} title={`Ready to import: ${plural(preview.vehicles, 'vehicle')}, ${plural(preview.stops, 'stop')}`}>
          <Stack space="space.100">
            {preview.problems.length ? <List type="unordered">{preview.problems.map((p) => <ListItem key={p}>{p}</ListItem>)}</List> : null}
            {preview.moreProblems ? <Text>{`And ${preview.moreProblems} more.`}</Text> : null}
            {preview.problems.length ? <Text>Rows with a problem are left out.</Text> : null}
          </Stack>
        </SectionMessage>
      ) : null}
      {preview?.sample.length ? (
        <DynamicTable
          caption="First stops"
          head={{ cells: ['Vehicle', 'When', 'Where', 'How it ended'].map((h) => ({ key: h, content: h })) }}
          rows={preview.sample.map((e) => ({ key: e.id, cells: [e.fleetId, e.when, e.where, e.resolution ? sentence(e.resolution.replace(/-/g, ' ')) : 'Not given'].map((c, i) => ({ key: String(i), content: c })) }))}
        />
      ) : null}
      <Inline space="space.100">
        <LoadingButton appearance={preview ? 'default' : 'primary'} isLoading={busy === 'preview'} isDisabled={Boolean(busy) || !(vehicles.trim() || stops.trim())} onClick={async () => setPreview(await call('preview', 'previewImport', { vehicles, stops }))}>Preview</LoadingButton>
        {preview ? <LoadingButton appearance="primary" isLoading={busy === 'import'} isDisabled={Boolean(busy) || !(preview.vehicles + preview.stops)} onClick={load}>Import</LoadingButton> : null}
        {has ? <LoadingButton appearance="subtle" isLoading={busy === 'remove'} isDisabled={Boolean(busy)} onClick={remove}>Remove imported rows</LoadingButton> : null}
      </Inline>
    </Card>
  );
}

function App() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [tab, setTab] = useState(null); // null: the first step that is not done
  const [key, setKey] = useState('AVR');
  const [name, setName] = useState('Vehicle reports');
  const [email, setEmail] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [editReporter, setEditReporter] = useState(false);
  const [raised, setRaised] = useState([]);
  const [profile, setProfile] = useState(null);
  const tour = useTour(TOUR, Boolean(status), (step) => setTab(step.tab));

  const load = async () => {
    const res = await invoke('setupStatus').catch(() => ({ error: 'Which Car did not answer in time. Try again in a moment.' }));
    if (res?.error) { setError(res.error); return; }
    setError(null);
    setStatus(res);
    setProfile((p) => p || res.profile);
    if (res.desk?.projectKey) { setKey(res.desk.projectKey); setName(res.desk.projectName || name); }
  };
  useEffect(() => { load(); }, []);

  const call = async (label, fn, payload) => {
    setBusy(label);
    try {
      const res = await invoke(fn, payload);
      if (res?.error) { flag('That did not work', res.error, 'error'); return null; }
      return res;
    } finally {
      setBusy(null);
    }
  };

  const createDesk = async () => {
    const p = await call('desk', 'setupProject', { projectKey: key, projectName: name });
    if (!p) return;
    if (!(await call('desk', 'setupRequestTypes'))) return;
    if (!(await call('desk', 'setupOrganizations'))) return;
    flag('Report desk ready', `${p.desk.projectKey} has its request types and organizations.`);
    await load();
  };

  const loadFleet = async () => {
    const r = await call('fleet', 'setupFleet');
    if (r) { flag('Fleet loaded', `${plural(r.vehicles, 'vehicle')}, ${plural(r.events, 'event')}.`); await load(); }
  };

  const raise = async (label, fn, payload) => {
    const res = await call(label, fn, payload);
    if (res?.issueKey) {
      setTab(fn === 'raise311' ? 'city' : 'report');
      setRaised((r) => [{ key: res.issueKey, what: label }, ...r]);
      flag(`${res.issueKey} raised`, 'Open it to see the vehicle report.');
      await load();
    }
  };

  if (error) return <Problem title="Setup could not load" text={error} onRetry={load} />;
  if (!status) return <Loading text="Loading setup" />;

  const desk = status.desk;
  const reporter = desk?.demoReporter || null;
  const deskReady = status.steps.project && status.steps.requestTypes && status.steps.organizations;
  const portalNote = deskReady && desk?.requestTypes?.some((t) => !t.onPortal);
  const reported = raised.length > 0 || status.steps.reported;
  const next = !deskReady ? 'desk' : !status.steps.fleet ? 'fleet' : !reported ? 'report' : null;
  const current = tab || next || 'report';

  return (
    <Stack space="space.250">
      <TopLine tone={next ? 'next' : 'done'} text={next ? NEXT[next] : 'Which Car is ready'} tour={tour}>
        {next ? null : <LinkButton appearance="primary" href={`/jira/servicedesk/projects/${desk.projectKey}/queues`}>Open the desk</LinkButton>}
      </TopLine>
      <TourCard tour={tour} />

      <Tabs id="yield-setup" selected={TABS.indexOf(current)} onChange={(i) => setTab(TABS[i])}>
        <TabList>
          <Tab>Report desk</Tab>
          <Tab>Fleet</Tab>
          <Tab>Raise a report</Tab>
          <Tab>City 311</Tab>
          <Tab>Agent and tools</Tab>
        </TabList>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="desk">
              <Card title={deskReady ? desk.projectName || 'Report desk' : 'Create the report desk'} done={deskReady}>
                {deskReady ? <Text color="color.text.subtle">{`Project ${desk.projectKey} has its ${plural(desk.requestTypes.length, 'request type')} and ${plural(desk.organizations.length, 'organization')}.`}</Text> : (
                  <Inline space="space.200" shouldWrap>
                    <Box xcss={fieldS}><Stack space="space.050">
                      <Label labelFor="key">Project key</Label>
                      <Textfield id="key" value={key} isDisabled={Boolean(desk?.projectKey)} onChange={(e) => setKey(e.target.value.toUpperCase())} width={120} />
                    </Stack></Box>
                    <Box xcss={fieldL}><Stack space="space.050">
                      <Label labelFor="name">Project name</Label>
                      <Textfield id="name" value={name} isDisabled={Boolean(desk?.projectKey)} onChange={(e) => setName(e.target.value)} width={320} />
                    </Stack></Box>
                  </Inline>
                )}
                <Inline><LoadingButton appearance={deskReady ? 'default' : 'primary'} isLoading={busy === 'desk'} isDisabled={Boolean(busy)} onClick={createDesk}>{deskReady ? 'Check the desk again' : 'Create the desk'}</LoadingButton></Inline>
                {portalNote ? (
                  <SectionMessage appearance="information" title="Show the request types on the portal">
                    <Text>In Project settings &gt; Request types, add the four request types to a portal group.</Text>
                  </SectionMessage>
                ) : null}
              </Card>
            </Spot>
            <Box xcss={tabBody}>
              <Card title="Operator">
                <Text color="color.text.subtle">These identifiers go into every regulator file.</Text>
                {profile ? (
                  <Inline space="space.200" shouldWrap>
                    {[['operator', 'Operator name'], ['tcpId', 'CPUC TCP ID'], ['dmvPermitId', 'DMV permit ID']].map(([k, l]) => (
                      <Box key={k} xcss={fieldM}><Stack space="space.050">
                        <Label labelFor={k}>{l}</Label>
                        <Textfield id={k} value={profile[k] || ''} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} width={240} />
                      </Stack></Box>
                    ))}
                  </Inline>
                ) : null}
                <Inline><LoadingButton isLoading={busy === 'profile'} isDisabled={Boolean(busy)} onClick={async () => { const r = await call('profile', 'saveProfile', { profile }); if (r) { setProfile(r.profile); flag('Operator saved', 'New filings use these values.'); } }}>Save operator</LoadingButton></Inline>
              </Card>
            </Box>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="fleet">
              <Card title={status.fleet.vehicles ? `Tollwind fleet: ${plural(status.fleet.vehicles, 'vehicle')}` : 'Load the Tollwind fleet'} done={status.fleet.vehicles > 0}>
                <Text color="color.text.subtle">The vehicles and their recent events. Reports are matched against these.</Text>
                <Inline><LoadingButton appearance={deskReady && !status.steps.fleet ? 'primary' : 'default'} isLoading={busy === 'fleet'} isDisabled={Boolean(busy)} onClick={loadFleet}>{status.fleet.vehicles ? 'Load the fleet again' : 'Load the fleet'}</LoadingButton></Inline>
              </Card>
            </Spot>
            <Box xcss={tabBody}><ImportFleet counts={status.fleet.imported} busy={busy} call={call} onChange={load} /></Box>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="report">
              <Card title="Example reports">
                <Stack>
                  {REPORTS.map((r, i) => (
                    <Box key={r.kind} xcss={reportRow}>
                      <Inline spread="space-between" alignBlock="center" space="space.200">
                        <Stack>
                          <Text weight="semibold">{r.title}</Text>
                          <Text size="small" color="color.text.subtle">{r.text}</Text>
                        </Stack>
                        <LoadingButton appearance={i === 0 && next === 'report' ? 'primary' : 'default'} isLoading={busy === r.title} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise(r.title, 'raiseSample', { kind: r.kind })}>Raise report</LoadingButton>
                      </Inline>
                    </Box>
                  ))}
                </Stack>
                {raised.length ? (
                  <SectionMessage appearance="success" title="Raised">
                    <Stack space="space.050">
                      {raised.map((r) => <Inline key={r.key} space="space.100"><Link href={`/browse/${r.key}`}>{r.key}</Link><Text>{r.what}</Text></Inline>)}
                    </Stack>
                  </SectionMessage>
                ) : null}
              </Card>
            </Spot>
            <Box xcss={tabBody}>
              <Card title="Reporter" done={Boolean(reporter)}>
                <Text color="color.text.subtle">{reporter ? `The fire station report is sent by ${reporter.displayName}, who gets the reply by email.` : 'Send the fire station report from an address you own, and the reply arrives there.'}</Text>
                {reporter && !editReporter ? <Inline><Button isDisabled={Boolean(busy)} onClick={() => setEditReporter(true)}>Change reporter</Button></Inline> : (
                  <Inline space="space.200" shouldWrap alignBlock="end">
                    <Box xcss={fieldL}><Stack space="space.050">
                      <Label labelFor="email">Email address</Label>
                      <Textfield id="email" value={email} onChange={(e) => setEmail(e.target.value)} width={320} />
                    </Stack></Box>
                    <Box xcss={fieldM}><Stack space="space.050">
                      <Label labelFor="rname">Name</Label>
                      <Textfield id="rname" value={reporterName} onChange={(e) => setReporterName(e.target.value)} width={240} />
                    </Stack></Box>
                    <LoadingButton isLoading={busy === 'reporter'} isDisabled={!deskReady || !email || Boolean(busy)} onClick={async () => { const r = await call('reporter', 'setupReporter', { email, displayName: reporterName }); if (r) { flag('Reporter saved', 'The fire station report is now sent on their behalf.'); setEmail(''); setEditReporter(false); await load(); } }}>{reporter ? 'Save reporter' : 'Add reporter'}</LoadingButton>
                  </Inline>
                )}
              </Card>
            </Box>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Stack space="space.150">
              {status.replay.records.length ? (
                <DynamicTable
                  head={{ cells: [{ key: 'case', content: 'Case', width: 16 }, { key: 'filed', content: 'Filed', width: 20 }, { key: 'place', content: 'Place', width: 34 }, { key: 'cat', content: 'Category', width: 18 }, { key: 'act', content: '', width: 12 }] }}
                  rows={status.replay.records.map((r) => ({
                    key: r.caseId,
                    cells: [
                      { key: 'case', content: r.caseId },
                      { key: 'filed', content: filedText(r.filed) },
                      { key: 'place', content: r.place },
                      { key: 'cat', content: sentence((r.category || 'not recorded').replace(/_/g, ' ')) },
                      { key: 'act', content: r.used ? (r.issueKey ? <Link href={`/browse/${r.issueKey}`}>{r.issueKey}</Link> : <Lozenge appearance="success">Raised</Lozenge>) : <LoadingButton spacing="compact" isLoading={busy === `311 case ${r.caseId}`} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise(`311 case ${r.caseId}`, 'raise311', { caseId: r.caseId })}>Raise report</LoadingButton> },
                    ],
                  }))}
                  rowsPerPage={8}
                />
              ) : <EmptyState header="No City 311 records" description="Complaints about driverless vehicles made to San Francisco 311 appear here." />}
              <Text size="small" color="color.text.subtlest">Source: San Francisco 311, DataSF</Text>
            </Stack>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Stack space="space.200">
              <Card title="Rovo agent">
                <Text color="color.text.subtle">Ask Which Car in Rovo chat or on any report.</Text>
                <List type="unordered">
                  <ListItem>Which vehicle was this?</ListItem>
                  <ListItem>What filings are due in the next 14 days?</ListItem>
                </List>
              </Card>
              <Card title="MCP tools">
                <Text color="color.text.subtle">The fleet's own systems send vehicle events in with these, and other assistants can ask about reports.</Text>
                <Text color="color.text.subtle">To turn them on, a site admin opens Atlassian Administration: Apps &gt; Sites &gt; Connected apps &gt; Which Car &gt; View app details &gt; Tools &gt; Expose tools to MCP-compatible apps.</Text>
              </Card>
            </Stack>
          </Box>
        </TabPanel>
      </Tabs>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
