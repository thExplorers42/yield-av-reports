// Which Car setup (Jira admin page): create the report desk, load the fleet, raise a first report.
// Every step can be run again safely.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, Textfield, Label, Link, LinkButton,
  DynamicTable, EmptyState, List, ListItem, ProgressTracker, Tabs, TabList, Tab, TabPanel, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { card, flag, plural, useTour, TourCard, TourButton, Spot } from './kit.jsx';

// Form fields: full width on a narrow screen, never wider than the value needs.
const fieldS = xcss({ width: '100%', maxWidth: '120px' });
const fieldM = xcss({ width: '100%', maxWidth: '240px' });
const fieldL = xcss({ width: '100%', maxWidth: '320px' });
const tabBody = xcss({ paddingBlockStart: 'space.200', width: '100%' });
const trackerBox = xcss({ width: '100%', maxWidth: '640px' });

const TABS = ['desk', 'fleet', 'report', 'city', 'operator', 'agent'];
const TOUR = [
  { tab: 'desk', spot: 'desk', title: 'Create the report desk', text: 'One click makes a service project with the request types reporters use.' },
  { tab: 'fleet', spot: 'fleet', title: 'Load the fleet', text: 'Vehicles and their events are what reports are matched against.' },
  { tab: 'report', spot: 'report', title: 'Raise a report', text: 'Pick one, open the new work item and look for the Which Car panel.' },
];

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

function App() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [tab, setTab] = useState(null); // null: the first step that is not done
  const [key, setKey] = useState('AVR');
  const [name, setName] = useState('Vehicle reports');
  const [email, setEmail] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [raised, setRaised] = useState([]);
  const [profile, setProfile] = useState(null);
  const tour = useTour(TOUR, Boolean(status), (step) => setTab(step.tab));

  const load = async () => {
    const res = await invoke('setupStatus');
    if (res?.error) { setError(res.error); return; }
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

  if (error) return <SectionMessage appearance="error" title="Setup could not load"><Text>{error}</Text></SectionMessage>;
  if (!status) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading</Text></Inline>;

  const desk = status.desk;
  const deskReady = status.steps.project && status.steps.requestTypes && status.steps.organizations;
  const portalNote = deskReady && desk?.requestTypes?.some((t) => !t.onPortal);
  const steps = [['desk', 'Report desk', deskReady], ['fleet', 'Fleet', status.steps.fleet], ['report', 'First report', deskReady && status.steps.fleet && (raised.length > 0 || status.steps.reported)]];
  const next = steps.find(([, , done]) => !done)?.[0] || null;
  const current = tab || next || 'report';

  return (
    <Stack space="space.250">
      <Inline spread="space-between" alignBlock="center" space="space.200">
        <Text color="color.text.subtle">{next ? 'Three steps to your first vehicle report' : 'Which Car is ready'}</Text>
        <Inline space="space.050">
          <TourButton tour={tour} />
          {deskReady ? <LinkButton spacing="compact" href={`/jira/servicedesk/projects/${desk.projectKey}/queues`}>{`Open ${desk.projectKey} queues`}</LinkButton> : null}
        </Inline>
      </Inline>
      <Box xcss={trackerBox}>
        <ProgressTracker
          label="Setup progress"
          spacing="cosy"
          items={steps.map(([id, label, done], i) => ({ id, label, percentageComplete: done && i < steps.length - 1 ? 100 : 0, status: done ? 'visited' : id === next ? 'current' : 'unvisited', onClick: () => setTab(id) }))}
        />
      </Box>
      <TourCard tour={tour} />

      <Tabs id="yield-setup" selected={TABS.indexOf(current)} onChange={(i) => setTab(TABS[i])}>
        <TabList>
          <Tab>Report desk</Tab>
          <Tab>Fleet</Tab>
          <Tab>Raise a report</Tab>
          <Tab>City 311</Tab>
          <Tab>Operator</Tab>
          <Tab>Agent and tools</Tab>
        </TabList>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="desk">
              <Card title={deskReady ? desk.projectName || 'Report desk' : 'Create the report desk'} done={deskReady}>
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
                {deskReady ? <Text size="small" color="color.text.subtle">{`${plural(desk.requestTypes.length, 'request type')} · ${plural(desk.organizations.length, 'organization')}`}</Text> : null}
                <Inline><LoadingButton appearance={deskReady ? 'default' : 'primary'} isLoading={busy === 'desk'} isDisabled={Boolean(busy)} onClick={createDesk}>{deskReady ? 'Check the desk again' : 'Create the desk'}</LoadingButton></Inline>
                {portalNote ? (
                  <SectionMessage appearance="information" title="Show the request types on the portal">
                    <Text>In Project settings &gt; Request types, add the four request types to a portal group.</Text>
                  </SectionMessage>
                ) : null}
              </Card>
            </Spot>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="fleet">
              <Card title={status.fleet.vehicles ? `Tollwind fleet: ${plural(status.fleet.vehicles, 'vehicle')}` : 'Load the Tollwind fleet'} done={status.steps.fleet}>
                <Text color="color.text.subtle">The vehicle registry and recent vehicle events. Fleet systems add new events with the record-vehicle-event tool.</Text>
                <Inline><LoadingButton appearance={deskReady && !status.steps.fleet ? 'primary' : 'default'} isLoading={busy === 'fleet'} isDisabled={Boolean(busy)} onClick={loadFleet}>{status.steps.fleet ? 'Load again' : 'Load the fleet'}</LoadingButton></Inline>
              </Card>
            </Spot>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="report">
              <Card title="Raise a report">
                <Stack space="space.150">
                  {REPORTS.map((r, i) => (
                    <Inline key={r.kind} spread="space-between" alignBlock="center" space="space.200">
                      <Stack space="space.0">
                        <Text weight="semibold">{r.title}</Text>
                        <Text size="small" color="color.text.subtle">{r.text}</Text>
                      </Stack>
                      <LoadingButton appearance={i === 0 ? 'primary' : 'default'} isLoading={busy === r.title} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise(r.title, 'raiseSample', { kind: r.kind })}>Raise</LoadingButton>
                    </Inline>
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
              <Card title="Reporter" done={Boolean(desk?.demoReporter)}>
                <Text color="color.text.subtle">Send the fire station report from an address you own, and the reply arrives there.</Text>
                <Inline space="space.200" shouldWrap alignBlock="end">
                  <Box xcss={fieldL}><Stack space="space.050">
                    <Label labelFor="email">Email address</Label>
                    <Textfield id="email" value={email} onChange={(e) => setEmail(e.target.value)} width={320} />
                  </Stack></Box>
                  <Box xcss={fieldM}><Stack space="space.050">
                    <Label labelFor="rname">Name</Label>
                    <Textfield id="rname" value={reporterName} onChange={(e) => setReporterName(e.target.value)} width={240} />
                  </Stack></Box>
                  <LoadingButton isLoading={busy === 'reporter'} isDisabled={!deskReady || !email || Boolean(busy)} onClick={async () => { const r = await call('reporter', 'setupReporter', { email, displayName: reporterName }); if (r) { flag('Reporter added', 'The fire station report is now sent on their behalf.'); setEmail(''); load(); } }}>Add reporter</LoadingButton>
                </Inline>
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
                      { key: 'act', content: r.used ? (r.issueKey ? <Link href={`/browse/${r.issueKey}`}>{r.issueKey}</Link> : <Lozenge appearance="success">Raised</Lozenge>) : <LoadingButton spacing="compact" isLoading={busy === `311 case ${r.caseId}`} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise(`311 case ${r.caseId}`, 'raise311', { caseId: r.caseId })}>Raise</LoadingButton> },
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
              <Inline><LoadingButton isLoading={busy === 'profile'} isDisabled={Boolean(busy)} onClick={async () => { const r = await call('profile', 'saveProfile', { profile }); if (r) { setProfile(r.profile); flag('Operator saved', 'New filings use these values.'); } }}>Save</LoadingButton></Inline>
            </Card>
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
                <Text color="color.text.subtle">A site admin turns these on in Atlassian Administration: Apps &gt; Sites &gt; Connected apps &gt; Which Car &gt; View app details &gt; Tools &gt; Expose tools to MCP-compatible apps.</Text>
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
