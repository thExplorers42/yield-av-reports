// Yield setup (Jira admin page): create the report desk, load the demo fleet, raise sample reports.
// Every step says what it creates, and can be run again safely.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, Textfield, Label, Link,
  DynamicTable, List, ListItem, HelperMessage, xcss,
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

// Form fields: full width on a narrow screen, never wider than the value needs.
const fieldS = xcss({ width: '100%', maxWidth: '120px' });
const fieldM = xcss({ width: '100%', maxWidth: '240px' });
const fieldL = xcss({ width: '100%', maxWidth: '320px' });

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-11-14T22:09:59" (San Francisco time, as 311 publishes it) -> "14 Nov 2026, 22:09".
function filedText(local) {
  const m = String(local || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${m[4]}:${m[5]}` : String(local || '');
}

const sentence = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
function flag(title, description, type = 'success') {
  showFlag({ id: `yield-setup-${Date.now()}`, title, description, type, isAutoDismiss: true });
}

function Step({ n, title, done, children }) {
  return (
    <Box xcss={card}>
      <Stack space="space.150">
        <Inline space="space.100" alignBlock="center">
          <Heading size="small" as="h2">{`${n}. ${title}`}</Heading>
          {done ? <Lozenge appearance="success">Done</Lozenge> : null}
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
  const [key, setKey] = useState('AVR');
  const [name, setName] = useState('Tollwind vehicle reports');
  const [email, setEmail] = useState('');
  const [reporterName, setReporterName] = useState('Demo captain (synthetic)');
  const [raised, setRaised] = useState([]);
  const [profile, setProfile] = useState(null);

  const load = async () => {
    const res = await invoke('setupStatus');
    if (res?.error) { setError(res.error); return; }
    setStatus(res);
    setProfile((p) => p || res.profile);
    if (res.desk?.projectKey) { setKey(res.desk.projectKey); setName(res.desk.projectName || name); }
  };
  useEffect(() => { load(); }, []);

  const call = async (label, name2, payload) => {
    setBusy(label);
    try {
      const res = await invoke(name2, payload);
      if (res?.error) { flag('That did not work', res.error, 'error'); return null; }
      return res;
    } finally {
      setBusy(null);
    }
  };

  const createDesk = async () => {
    const p = await call('desk', 'setupProject', { projectKey: key, projectName: name });
    if (!p) return;
    const t = await call('desk', 'setupRequestTypes');
    if (!t) return;
    const o = await call('desk', 'setupOrganizations');
    if (!o) return;
    flag('Report desk ready', `${p.desk.projectKey}: request types and customer organizations are in place.`);
    await load();
  };

  const raise = async (label, fn, payload) => {
    const res = await call(label, fn, payload);
    if (res?.issueKey) {
      setRaised((r) => [{ key: res.issueKey, what: label }, ...r]);
      flag(`${res.issueKey} raised`, 'Yield reads it within a few seconds. Open it to see the report panel.');
      await load();
    }
  };

  if (error) return <SectionMessage appearance="error" title="Setup could not load"><Text>{error}</Text></SectionMessage>;
  if (!status) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading</Text></Inline>;

  const desk = status.desk;
  const deskReady = status.steps.project && status.steps.requestTypes && status.steps.organizations;
  const portalNote = desk?.requestTypes?.some((t) => !t.onPortal);

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading size="large" as="h1">Yield setup</Heading>
        <Text>
          Yield turns outside reports about a driverless fleet into a confirmed vehicle, the regulatory filings the report requires, and an answer for the reporter. This page creates a Jira Service Management desk for those reports and loads a demo fleet.
        </Text>
        <SectionMessage appearance="information" title="Demo data is labelled">
          <Text>Tollwind is a fictional operator. Its vehicles and their events are synthetic and are marked Synthetic data wherever they appear. The City 311 complaints are real public records from DataSF.</Text>
        </SectionMessage>
      </Stack>

      <Step n={1} title="Create the report desk" done={deskReady}>
        <Text>Creates a service project with three one-sentence request types (a vehicle blocked an emergency response; report a problem with a vehicle; Notice of AV Noncompliance), a City 311 request type, and customer organizations for the fire department, the police and the city 311 feed.</Text>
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
        <Inline space="space.100" alignBlock="center">
          <LoadingButton appearance={deskReady ? 'default' : 'primary'} isLoading={busy === 'desk'} isDisabled={Boolean(busy)} onClick={createDesk}>{deskReady ? 'Check the desk again' : 'Create the desk'}</LoadingButton>
          {desk?.projectKey ? <Link href={`/jira/servicedesk/projects/${desk.projectKey}/queues`}>{`Open ${desk.projectKey} queues`}</Link> : null}
        </Inline>
        {deskReady && portalNote ? (
          <SectionMessage appearance="warning" title="One manual step for the portal">
            <Text>Request types created through the API are not on the help center yet. In Project settings &gt; Request types, move the four Yield request types into a portal group. Reports raised here, by email or through the API work without this step.</Text>
          </SectionMessage>
        ) : null}
      </Step>

      <Step n={2} title="Load the demo fleet" done={status.steps.fleet}>
        <Text>{`Stores the fleet registry (24 synthetic Tollwind vehicles) and a day of synthetic vehicle events: stops, remote assistance and yields to emergency vehicles, plus synthetic events near ${status.replay.records.length ? 'the real' : ''} City 311 complaints. In a real deployment the fleet's systems send these through the record-vehicle-event tool.`}</Text>
        <Inline space="space.100" alignBlock="center">
          <LoadingButton appearance={deskReady && !status.steps.fleet ? 'primary' : 'default'} isLoading={busy === 'fleet'} isDisabled={Boolean(busy)} onClick={async () => { const r = await call('fleet', 'setupFleet'); if (r) { flag('Demo fleet loaded', `${r.vehicles} vehicles, ${r.events} events.`); load(); } }}>
            {status.steps.fleet ? 'Load again' : 'Load the demo fleet'}
          </LoadingButton>
          {status.fleet.vehicles ? <Text size="small" color="color.text.subtle">{`${status.fleet.vehicles} vehicles in the registry`}</Text> : null}
        </Inline>
      </Step>

      <Step n={3} title="Raise a sample report" done={raised.length > 0}>
        <Text>Each sample is written for the current time, with the synthetic fleet events that explain it, and raised as a request on the desk. An internal note on it says it is synthetic.</Text>
        <Inline space="space.100" shouldWrap>
          <LoadingButton appearance="primary" isLoading={busy === 'Fire station blocked'} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise('Fire station blocked', 'raiseSample', { kind: 'golden' })}>A vehicle blocked a fire station</LoadingButton>
          <LoadingButton isLoading={busy === 'Bike crash'} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise('Bike crash', 'raiseSample', { kind: 'crash' })}>A crash with a cyclist</LoadingButton>
          <LoadingButton isLoading={busy === 'Police notice'} isDisabled={!deskReady || Boolean(busy)} onClick={() => raise('Police notice', 'raiseSample', { kind: 'notice' })}>A police notice (OL 325)</LoadingButton>
        </Inline>
        {!status.steps.fleet ? <HelperMessage>Load the demo fleet first, so the background events are there too.</HelperMessage> : null}
        {raised.length ? (
          <List type="unordered">
            {raised.map((r) => <ListItem key={r.key}><Inline space="space.050"><Link href={`/browse/${r.key}`}>{r.key}</Link><Text>{r.what}</Text></Inline></ListItem>)}
          </List>
        ) : null}
      </Step>

      <Step n={4} title="Replay a real City 311 complaint">
        <Text>Real complaints about driverless vehicles made to San Francisco 311 where no operator was recorded. Addresses are shown to the block. Some have a synthetic Tollwind event nearby; some have none, which is the "not one of ours" answer.</Text>
        <Text size="small" color="color.text.subtle">{`Source: ${status.replay.source}`}</Text>
        {status.replay.records.length ? (
        <DynamicTable
          head={{ cells: [{ key: 'case', content: 'Case' }, { key: 'filed', content: 'Filed' }, { key: 'place', content: 'Place' }, { key: 'cat', content: 'Category' }, { key: 'act', content: '' }] }}
          rows={status.replay.records.map((r) => ({
            key: r.caseId,
            cells: [
              { key: 'case', content: r.caseId },
              { key: 'filed', content: filedText(r.filed) },
              { key: 'place', content: r.place },
              { key: 'cat', content: sentence((r.category || 'not recorded').replace(/_/g, ' ')) },
              { key: 'act', content: r.used ? (r.issueKey ? <Link href={`/browse/${r.issueKey}`}>{`Raised as ${r.issueKey}`}</Link> : <Lozenge appearance="success">Raised</Lozenge>) : <Button spacing="compact" isDisabled={!deskReady || Boolean(busy)} onClick={() => raise(`311 case ${r.caseId}`, 'raise311', { caseId: r.caseId })}>Raise</Button> },
            ],
          }))}
          rowsPerPage={6}
        />
        ) : <Text color="color.text.subtle">No City 311 records came with this version of Yield.</Text>}
      </Step>

      <Step n={5} title="Optional: a demo reporter who gets the replies" done={Boolean(desk?.demoReporter)}>
        <Text>Add an email address you own (for example a plus-address of your own). Yield adds it as a customer in the fire department organization and raises the fire-station sample on its behalf, so the reply arrives in your inbox. Never use someone else's address.</Text>
        <Inline space="space.200" shouldWrap>
          <Box xcss={fieldL}><Stack space="space.050">
            <Label labelFor="email">Email you own</Label>
            <Textfield id="email" value={email} onChange={(e) => setEmail(e.target.value)} width={320} />
          </Stack></Box>
          <Box xcss={fieldM}><Stack space="space.050">
            <Label labelFor="rname">Display name</Label>
            <Textfield id="rname" value={reporterName} onChange={(e) => setReporterName(e.target.value)} width={240} />
          </Stack></Box>
        </Inline>
        <Inline><LoadingButton isLoading={busy === 'reporter'} isDisabled={!deskReady || !email || Boolean(busy)} onClick={async () => { const r = await call('reporter', 'setupReporter', { email, displayName: reporterName }); if (r) { flag('Demo reporter added', 'The fire-station sample is now raised on their behalf.'); setEmail(''); load(); } }}>Add demo reporter</LoadingButton></Inline>
      </Step>

      <Step n={6} title="Operator profile">
        <Text>Used to fill the regulator templates. The defaults are demo identifiers, clearly not real permits.</Text>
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
        <Inline><LoadingButton isLoading={busy === 'profile'} isDisabled={Boolean(busy)} onClick={async () => { const r = await call('profile', 'saveProfile', { profile }); if (r) { setProfile(r.profile); flag('Profile saved', 'New filings use these values.'); } }}>Save profile</LoadingButton></Inline>
      </Step>

      <Step n={7} title="Rovo agent and MCP tools">
        <List type="unordered">
          <ListItem>The Vehicle report desk agent is in Rovo chat and on each report. Ask it "Which vehicle was this?" or "What filings are due in the next 14 days?"</ListItem>
          <ListItem>MCP tools are off until a site admin turns them on: admin.atlassian.com &gt; Apps &gt; Sites &gt; this site &gt; Connected apps &gt; Yield AV reports &gt; View app details &gt; Tools &gt; Expose tools to MCP-compatible apps.</ListItem>
          <ListItem>Fleet systems then record vehicle events with record-vehicle-event; Yield adds each event as a candidate to the open reports it may explain.</ListItem>
        </List>
      </Step>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
