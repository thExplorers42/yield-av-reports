// The report panel on a desk work item: which vehicle, what the report requires, what the reporter
// said, and the reply. Every suggestion shows its source and can be changed or undone; nothing
// consequential happens without a person's click.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, TextArea, Link,
  Modal, ModalTransition, ModalHeader, ModalTitle, ModalBody, ModalFooter, List, ListItem, User, ProgressTracker,
  Tabs, TabList, Tab, TabPanel, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { matchHeight } from '../frame/draw.js';
import { card, Columns, flag, plural, TextAction, useTour, TourCard, TourButton, Spot, Picture } from './kit.jsx';

const ruleBox = xcss({ padding: 'space.150', borderRadius: 'radius.medium', backgroundColor: 'color.background.neutral' });
const row = xcss({ paddingBlock: 'space.150', borderBottomWidth: 'border.width', borderBottomStyle: 'solid', borderBottomColor: 'color.border' });
const tabBody = xcss({ paddingBlockStart: 'space.200', width: '100%' });

const MATCH_LOZENGE = { strong: 'success', possible: 'information', weak: 'neutral' };
const TABS = ['vehicle', 'filings', 'reply', 'report', 'activity'];

const TOUR = [
  { tab: 'vehicle', spot: 'vehicle', title: 'See which vehicle it was', text: 'The map and timeline compare the reported place and time with the fleet\'s own records.' },
  { tab: 'vehicle', spot: 'match', title: 'Confirm the match', text: 'Confirming links the vehicle to this report and works out what has to be filed. You can undo it.' },
  { tab: 'filings', spot: 'filings', title: 'Create the filings', text: 'Every filing the report requires, with its deadline and the rule behind it. Each becomes a sub-task.' },
  { tab: 'reply', spot: 'reply', title: 'Reply to the reporter', text: 'The draft uses confirmed facts only. Edit it and send it as a public reply.' },
];

/** Enough rows to show the whole draft at the panel's usual width. */
function rowsFor(text) {
  const rows = String(text || '').split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 72)), 0);
  return Math.min(16, Math.max(6, rows + 1));
}

// ---------- what the reporter said ----------

const READ_BY = { 'model and rules': 'Read by AI, checked by rules', rules: 'Read by rules', city: 'From the City 311 record' };

function FactRow({ f, busy, onCorrect, showWords }) {
  let action = null;
  if (f.corrected) {
    action = <TextAction isDisabled={busy} onClick={() => onCorrect(f.key, null)}>Undo change</TextAction>;
  } else if (f.correctable && typeof f.value === 'boolean') {
    action = (
      <TextAction isDisabled={busy} onClick={() => onCorrect(f.key, !f.value)}>
        {f.value ? 'Not right' : 'Actually yes'}
      </TextAction>
    );
  }
  // One line per fact. The reporter's words sit under it when shown; a fact with no quote always says
  // where it came from (for example a time taken from when the report arrived).
  const note = showWords
    ? [f.quote ? `“${f.quote}”` : null, f.source].filter(Boolean).join(' · ')
    : (!f.quote && f.source) || null;
  return (
    <Stack space="space.0">
      <Inline space="space.100" spread="space-between" alignBlock="baseline">
        <Inline space="space.100" alignBlock="baseline" shouldWrap>
          <Text weight="semibold">{f.label}</Text>
          <Text>{f.display}</Text>
          {f.precision ? <Text size="small" color="color.text.subtlest">{f.precision}</Text> : null}
          {f.disputed ? <Lozenge appearance="warning">Check</Lozenge> : null}
          {f.corrected ? <Lozenge appearance="information">Changed</Lozenge> : null}
        </Inline>
        {action}
      </Inline>
      {note ? <Text size="small" color="color.text.subtle">{note}</Text> : null}
    </Stack>
  );
}

function Reporter({ report, busy, reading, onCorrect, onReadAgain }) {
  const [showWords, setShowWords] = useState(false);
  const isDenied = (f) => f.value === false && !f.corrected && f.key !== 'injury';
  const facts = [...report.facts.filter((f) => !isDenied(f)), ...report.facts.filter(isDenied)];
  const quoted = report.facts.filter((f) => f.quote).length;
  return (
    <Stack space="space.200">
      <Inline spread="space-between" alignBlock="center" space="space.100">
        <Text size="small" color="color.text.subtle">{[`Received ${report.receivedText}`, report.report.organization, READ_BY[report.readBy] || READ_BY.city].filter(Boolean).join(' · ')}</Text>
        <LoadingButton appearance="default" spacing="compact" isDisabled={busy} isLoading={reading} onClick={onReadAgain}>Read again</LoadingButton>
      </Inline>
      <Stack space={showWords ? 'space.200' : 'space.075'}>
        {facts.map((f) => <FactRow key={f.key} f={f} busy={busy} onCorrect={onCorrect} showWords={showWords} />)}
      </Stack>
      {quoted ? (
        <Inline><TextAction onClick={() => setShowWords(!showWords)}>{showWords ? "Hide the reporter's words" : "Show the reporter's words"}</TextAction></Inline>
      ) : null}
    </Stack>
  );
}

// ---------- the vehicle ----------

/** Where, when and what: the match in three short facts. */
function matchFacts(c) {
  const e = c.event || {};
  return [
    ['Where', c.metres != null ? `${c.metres} m from the reported place` : 'On the reported street'],
    ['When', c.minutesApart == null ? e.when : c.minutesApart === 0 ? 'At the reported time' : `${c.minutesApart} min from the reported time`],
    ['What', [e.typeText, e.lengthText].filter(Boolean).join(' for ')],
  ];
}

function Evidence({ facts }) {
  return (
    <Columns per={3}>
      {facts.map(([k, v]) => (
        <Stack key={k} space="space.0">
          <Text size="small" color="color.text.subtlest">{k}</Text>
          <Text weight="medium">{v || 'Not recorded'}</Text>
        </Stack>
      ))}
    </Columns>
  );
}

function Candidate({ c, busy, onConfirm, onReject }) {
  const [showWhy, setShowWhy] = useState(false);
  return (
    <Box xcss={card}>
      <Stack space="space.150">
        <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
          <Inline space="space.100" alignBlock="center">
            <Heading size="small" as="h3">{c.fleetId}</Heading>
            <Lozenge appearance={MATCH_LOZENGE[c.confidence] || 'neutral'}>{c.strength}</Lozenge>
          </Inline>
          <Inline space="space.050">
            <Button appearance="subtle" isDisabled={busy} onClick={() => onReject(c)}>Not this vehicle</Button>
            <Button appearance="primary" isDisabled={busy} onClick={() => onConfirm(c)}>Confirm vehicle</Button>
          </Inline>
        </Inline>
        <Evidence facts={matchFacts(c)} />
        {showWhy ? <List type="unordered">{c.reasons.map((r, i) => <ListItem key={`${c.eventId}-${i}`}>{r}</ListItem>)}</List> : null}
        <Inline><TextAction onClick={() => setShowWhy(!showWhy)}>{showWhy ? 'Hide the evidence' : 'Show the evidence'}</TextAction></Inline>
      </Stack>
    </Box>
  );
}

function Confirmed({ report, busy, onReject, onUnconfirm }) {
  const v = report.vehicle;
  const same = report.candidates.find((c) => c.eventId === v.event?.eventId);
  const facts = same ? matchFacts(same) : [['When', v.event?.when], ['What', [v.event?.typeText, v.event?.lengthText].filter(Boolean).join(' for ')]];
  return (
    <Box xcss={card}>
      <Stack space="space.150">
        <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
          <Inline space="space.100" alignBlock="center">
            <Heading size="small" as="h3">{v.fleetId}</Heading>
            <Lozenge appearance="success">Confirmed</Lozenge>
          </Inline>
          <Inline space="space.050">
            <Button appearance="subtle" spacing="compact" isDisabled={busy} onClick={() => onReject({ eventId: v.event?.eventId, fleetId: v.fleetId })}>Not this vehicle</Button>
            <Button appearance="default" spacing="compact" isDisabled={busy} onClick={onUnconfirm}>Undo confirmation</Button>
          </Inline>
        </Inline>
        <Evidence facts={facts} />
        <Inline space="space.100" alignBlock="center" shouldWrap>
          {v.registry ? <Text size="small" color="color.text.subtle">{`${v.registry.make} ${v.registry.model} · ${v.registry.year} · plate ${v.registry.plate}`}</Text> : null}
          <Text size="small" color="color.text.subtle">{v.via === 'rovo' ? 'Confirmed through Rovo by' : 'Confirmed by'}</Text>
          {v.by ? <User accountId={v.by} /> : <Text size="small">a person</Text>}
        </Inline>
      </Stack>
    </Box>
  );
}

function Vehicle({ report, busy, tour, onConfirm, onReject, onUnconfirm, onRestore, onNext }) {
  const [picked, setPicked] = useState(null);
  const confirmedId = report.vehicle?.event?.eventId || null;
  const chosen = report.candidates.find((c) => c.eventId === picked) || report.candidates[0] || null;
  const selected = confirmedId || chosen?.eventId || null;
  const picture = useMemo(() => ({ kind: 'match', data: report.scene, selected }), [report.scene, selected]);
  const others = confirmedId ? [] : report.candidates.filter((c) => c !== chosen);
  return (
    <Stack space="space.200">
      {report.scene ? <Spot tour={tour} name="vehicle"><Picture picture={picture} height={matchHeight(report.scene)} onPick={setPicked} /></Spot> : null}
      <Spot tour={tour} name="match">
        {report.vehicle ? <Confirmed report={report} busy={busy} onReject={onReject} onUnconfirm={onUnconfirm} />
          : chosen ? <Candidate key={chosen.eventId} c={chosen} busy={busy} onConfirm={onConfirm} onReject={onReject} />
            : (
              <Box xcss={card}>
                <Inline spread="space-between" alignBlock="center" space="space.200">
                  <Stack space="space.050">
                    <Heading size="small" as="h3">No fleet vehicle was there</Heading>
                    <Text color="color.text.subtle">{`${plural(report.searched.events, 'fleet event')} checked; none within ${report.searched.metres} m and ${report.searched.minutes} minutes.`}</Text>
                  </Stack>
                  {report.next?.step ? <Button appearance="primary" onClick={onNext}>{report.next.step === 'filings' ? 'View filings' : 'Review the reply'}</Button> : null}
                </Inline>
              </Box>
            )}
      </Spot>
      {others.length ? (
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtle">Also nearby</Text>
          {others.map((c) => <Button key={c.eventId} spacing="compact" onClick={() => setPicked(c.eventId)}>{c.fleetId}</Button>)}
        </Inline>
      ) : null}
      {report.rejected.length ? (
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtle">Ruled out</Text>
          {report.rejected.map((id) => (
            <TextAction key={id} size="small" isDisabled={busy} onClick={() => onRestore(id)}>{`Restore ${id.split('-').slice(0, 2).join('-')}`}</TextAction>
          ))}
        </Inline>
      ) : null}
    </Stack>
  );
}

// ---------- what the report requires ----------

function Deadline({ d }) {
  if (!d.due) return null;
  const left = d.due.daysLeft;
  const words = left == null ? null : left < 0 ? `${plural(-left, 'day')} ago` : left === 0 ? 'Today' : `In ${plural(left, 'day')}`;
  const tone = d.late || (left != null && left < 0) ? 'danger' : left != null && left <= 7 ? 'warning' : 'neutral';
  return (
    <Inline space="space.075" alignBlock="center">
      <Text>{d.due.label.replace(/^by /, '')}</Text>
      {words ? <Lozenge appearance={tone}>{words}</Lozenge> : null}
    </Inline>
  );
}

// One row per duty: what, when, and its filing. Why it applies and the rule's own words are one click away.
function Duty({ d, busy, onFileOne }) {
  const [showWhy, setShowWhy] = useState(false);
  const [, name, detail] = d.title.match(/^(.*?)(?: \((.*)\))?$/) || [null, d.title, null];
  const kind = detail ? detail[0].toUpperCase() + detail.slice(1) : null;
  return (
    <Box xcss={row}>
      <Stack space="space.100">
        <Inline spread="space-between" alignBlock="start" space="space.200">
          <Stack space="space.025">
            <Text weight="semibold">{name}</Text>
            <Inline space="space.100" alignBlock="center" shouldWrap>
              {kind ? <Text size="small" color="color.text.subtle">{kind}</Text> : null}
              <TextAction size="small" onClick={() => setShowWhy(!showWhy)}>{showWhy ? 'Hide the rule' : 'Show the rule'}</TextAction>
            </Inline>
          </Stack>
          <Stack space="space.050" alignInline="end">
            <Deadline d={d} />
            {d.filing ? <Link href={`/browse/${d.filing.key}`}>{d.filing.key}</Link>
              : d.status === 'check' && d.due ? <Button spacing="compact" isDisabled={busy} onClick={() => onFileOne(d)}>Create anyway</Button>
                : d.status === 'check' ? <Lozenge appearance="warning">Check</Lozenge>
                  : d.status === 'note' ? <Lozenge>Note</Lozenge> : null}
          </Stack>
        </Inline>
        {showWhy ? (
          <Box xcss={ruleBox}>
            <Stack space="space.100">
              <List type="unordered">{d.reasons.map((r, i) => <ListItem key={`${d.id}-r${i}`}>{r}</ListItem>)}</List>
              {d.copies.length ? <Text size="small" color="color.text.subtle">{d.copies.join(' ')}</Text> : null}
              {d.quotes.map((q, i) => (
                <Stack key={`${d.id}-q${i}`} space="space.050">
                  <Text as="em">{q.text}</Text>
                  <Inline space="space.100">
                    <Text size="small" color="color.text.subtle">{q.cite}</Text>
                    {q.url ? <Link href={q.url} openNewTab>Source</Link> : null}
                  </Inline>
                </Stack>
              ))}
            </Stack>
          </Box>
        ) : null}
      </Stack>
    </Box>
  );
}

function Requires({ report, busy, onCreate, onFileOne }) {
  const [showNot, setShowNot] = useState(false);
  const required = report.duties.filter((d) => d.status === 'required');
  const maybe = report.duties.filter((d) => d.status === 'check' || d.status === 'note');
  const not = report.duties.filter((d) => d.status === 'not-required');
  const toFile = required.filter((d) => !d.filing);
  const waiting = !report.vehicle && report.candidates.length > 0;
  return (
    <Stack space="space.200">
      <Inline spread="space-between" alignBlock="center" space="space.200">
        <Heading size="small" as="h3">{required.length ? `${plural(required.length, 'filing')} required` : waiting && maybe.length ? 'Filings depend on the vehicle' : 'No filings required'}</Heading>
        {toFile.length ? <Button appearance={waiting ? 'default' : 'primary'} isDisabled={busy} onClick={onCreate}>{`Create filings (${toFile.length})`}</Button>
          : required.length ? <Lozenge appearance="success">All created</Lozenge> : null}
      </Inline>
      {waiting ? <Text size="small" color="color.text.subtle">{required.length ? 'Confirm the vehicle to settle the rest.' : 'Confirm the vehicle to settle these.'}</Text> : null}
      {required.length ? <Stack>{required.map((d) => <Duty key={d.id} d={d} busy={busy} onFileOne={onFileOne} />)}</Stack> : null}
      {maybe.length ? (
        <Stack>
          <Heading size="xsmall" as="h4">To check</Heading>
          {maybe.map((d) => <Duty key={d.id} d={d} busy={busy} onFileOne={onFileOne} />)}
        </Stack>
      ) : null}
      {not.length ? (
        <Stack space="space.100">
          <Inline><TextAction onClick={() => setShowNot(!showNot)}>{showNot ? 'Hide what is not required' : `Not required (${not.length})`}</TextAction></Inline>
          {showNot ? <List type="unordered">{not.map((d) => <ListItem key={d.id}>{`${d.title}: ${d.reasons[0]}`}</ListItem>)}</List> : null}
        </Stack>
      ) : null}
    </Stack>
  );
}

// ---------- the reply ----------

function Reply({ report, busy, onSend }) {
  const [text, setText] = useState(report.reply.draft);
  const [edited, setEdited] = useState(false);
  useEffect(() => {
    if (!edited) setText(report.reply.draft);
  }, [report.reply.draft]);
  if (report.reply.sent) {
    return (
      <SectionMessage appearance="success" title="Reply sent">
        <Inline space="space.075" alignBlock="center" shouldWrap>
          <Text>{`Sent to the reporter on ${report.reply.sent.when}${report.reply.sent.by ? ' by' : ''}`}</Text>
          {report.reply.sent.by ? <User accountId={report.reply.sent.by} /> : null}
        </Inline>
      </SectionMessage>
    );
  }
  const early = !report.vehicle && report.candidates.length > 0;
  return (
    <Stack space="space.150">
      <TextArea value={text} minimumRows={rowsFor(report.reply.draft)} resize="vertical" onChange={(e) => { setText(e.target.value); setEdited(true); }} />
      {report.reply.basis.length ? <Text size="small" color="color.text.subtle">{`Based on: ${report.reply.basis.join('; ')}`}</Text> : null}
      <Inline space="space.100">
        <Button appearance={early ? 'default' : 'primary'} isDisabled={busy || text.trim().length < 20} onClick={() => onSend(text)}>Send reply</Button>
        {edited ? <Button appearance="subtle" isDisabled={busy} onClick={() => { setText(report.reply.draft); setEdited(false); }}>Back to the draft</Button> : null}
      </Inline>
    </Stack>
  );
}

// ---------- activity ----------

function Activity({ items }) {
  if (!items.length) return <Text color="color.text.subtle">No activity yet.</Text>;
  return (
    <Stack>
      {items.map((h, i) => (
        <Box key={`h${i}`} xcss={row}>
          <Inline spread="space-between" alignBlock="center" space="space.200">
            <Stack space="space.025">
              <Text>{h.text}</Text>
              <Text size="small" color="color.text.subtlest">{h.when}</Text>
            </Stack>
            {h.by ? <User accountId={h.by} /> : null}
          </Inline>
        </Box>
      ))}
    </Stack>
  );
}

// ---------- the journey ----------

const JOURNEY = [['report', 'Report'], ['vehicle', 'Vehicle'], ['filings', 'Filings'], ['reply', 'Reply']];

/** Report read, vehicle settled, filings created, reply sent: what is done, and which is next. */
function Journey({ report, onOpen }) {
  const toFile = report.duties.some((d) => d.status === 'required' && !d.filing);
  const vehicleSettled = Boolean(report.vehicle) || !report.candidates.length;
  const done = { report: true, vehicle: vehicleSettled, filings: vehicleSettled && !toFile, reply: Boolean(report.reply.sent) };
  return (
    <ProgressTracker
      label="Progress of this report"
      spacing="cosy"
      items={JOURNEY.map(([id, label], i) => ({
        id,
        label,
        percentageComplete: done[id] && i < JOURNEY.length - 1 ? 100 : 0, // the last step has no bar after it
        status: done[id] ? 'visited' : report.next?.step === id ? 'current' : 'unvisited',
        onClick: () => onOpen(id),
      }))}
    />
  );
}

// ---------- the panel ----------

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [doing, setDoing] = useState(null); // the action in progress, so only its button spins
  const [confirm, setConfirm] = useState(null); // { kind, ... } for the confirmation modal
  const [tab, setTab] = useState(null); // null: the tab of the next step
  const tries = useRef(0);
  const showStep = useCallback((step) => setTab(step.tab), []);
  const tour = useTour(TOUR, data?.state === 'ready', showStep);

  const load = useCallback(async () => {
    let res;
    try {
      res = await invoke('getReport');
    } catch (e) {
      setError('Which Car did not answer in time. Try again in a moment.');
      return;
    }
    if (res?.error) { setError(res.error); return; }
    setError(null);
    setData(res);
  }, []);

  const retry = async () => {
    setBusy(true);
    try { await load(); } finally { setBusy(false); }
  };

  useEffect(() => { load(); }, [load]);

  // A new report is read in the background; check again every few seconds for a minute and a half.
  useEffect(() => {
    if (data?.state !== 'reading' || tries.current >= 30) return undefined;
    const t = setTimeout(() => { tries.current += 1; load(); }, 3000);
    return () => clearTimeout(t);
  }, [data, load]);

  const run = async (name, payload, done) => {
    setBusy(true);
    setDoing(name);
    try {
      const res = await invoke(name, payload);
      if (res?.error) {
        flag('That did not work', res.error, 'error');
      } else {
        setData(res);
        if (name !== 'correct' && name !== 'readAgain') setTab(null);
        if (done) done(res);
      }
    } finally {
      setBusy(false);
      setDoing(null);
      setConfirm(null);
    }
  };

  if (error) {
    return (
      <SectionMessage appearance="error" title="Which Car could not load this report">
        <Stack space="space.100">
          <Text>{error}</Text>
          <Inline><LoadingButton isLoading={busy} onClick={retry}>Try again</LoadingButton></Inline>
        </Stack>
      </SectionMessage>
    );
  }
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading</Text></Inline>;
  if (data.state === 'no-desk') {
    return <SectionMessage appearance="information" title="Which Car is not set up yet"><Text>A Jira admin creates the report desk in Which Car setup.</Text></SectionMessage>;
  }
  if (data.state === 'not-desk') {
    return <Text color="color.text.subtle">{`Which Car reads reports in the ${data.projectKey} desk. This work item is in another project.`}</Text>;
  }
  if (data.state === 'filing') {
    return data.parentKey ? (
      <Inline space="space.050" alignBlock="center" shouldWrap>
        <Text color="color.text.subtle">This is a filing. Its vehicle report is on</Text>
        <Link href={`/browse/${data.parentKey}`}>{data.parentKey}</Link>
      </Inline>
    ) : <Text color="color.text.subtle">This is a filing. Its vehicle report is on the request it came from.</Text>;
  }
  if (data.state === 'reading') {
    return tries.current < 30 ? (
      <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Reading the report…</Text></Inline>
    ) : (
      <SectionMessage appearance="warning" title="Not read yet">
        <Stack space="space.100">
          <Text>Which Car has not finished reading this report.</Text>
          <Inline><LoadingButton isLoading={busy} onClick={() => run('readAgain')}>Read it now</LoadingButton></Inline>
        </Stack>
      </SectionMessage>
    );
  }

  const r = data.report;
  const toFile = r.duties.filter((d) => d.status === 'required' && !d.filing);
  const current = tab || (r.next?.step === 'filings' && !r.vehicle ? 'vehicle' : r.next?.step === 'reply' && !r.vehicle ? 'vehicle' : r.next?.step) || 'vehicle';
  const open = r.duties.filter((d) => d.status === 'required').length;

  return (
    <Stack space="space.200">
      <Inline spread="space-between" alignBlock="center" space="space.200">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          {r.next?.done ? <Lozenge appearance="success">Done</Lozenge> : <Lozenge appearance="information">Next</Lozenge>}
          <Text weight="semibold">{r.next?.text}</Text>
        </Inline>
        <TourButton tour={tour} />
      </Inline>
      <Journey report={r} onOpen={setTab} />
      <TourCard tour={tour} />

      <Tabs id="yield-report" selected={TABS.indexOf(current)} onChange={(i) => setTab(TABS[i])}>
        <TabList>
          <Tab>Vehicle</Tab>
          <Tab>{open ? `Filings (${open})` : 'Filings'}</Tab>
          <Tab>Reply</Tab>
          <Tab>Report</Tab>
          <Tab>Activity</Tab>
        </TabList>
        <TabPanel>
          <Box xcss={tabBody}>
            <Vehicle
              report={r}
              busy={busy}
              tour={tour}
              onNext={() => setTab(r.next.step)}
              onConfirm={(c) => setConfirm({ kind: 'confirm', c })}
              onReject={(c) => run('reject', { eventId: c.eventId }, () => flag('Vehicle ruled out', `${c.fleetId} is no longer suggested for this report.`, 'info'))}
              onUnconfirm={() => run('unconfirm', {}, () => flag('Confirmation undone', 'The filings that depend on the vehicle are open again.', 'info'))}
              onRestore={(eventId) => run('restore', { eventId })}
            />
          </Box>
        </TabPanel>
        <TabPanel>
          <Box xcss={tabBody}>
            <Spot tour={tour} name="filings">
              <Requires report={r} busy={busy} onCreate={() => setConfirm({ kind: 'file', duties: toFile })} onFileOne={(d) => setConfirm({ kind: 'file', duties: [d] })} />
            </Spot>
          </Box>
        </TabPanel>
        <TabPanel>
          <Box xcss={tabBody}><Spot tour={tour} name="reply"><Reply report={r} busy={busy} onSend={(text) => setConfirm({ kind: 'send', text })} /></Spot></Box>
        </TabPanel>
        <TabPanel>
          <Box xcss={tabBody}>
            <Reporter
              report={r}
              busy={busy}
              reading={doing === 'readAgain'}
              onCorrect={(key, value) => run('correct', { key, value }, () => flag('Fact updated', 'The match and the filings are up to date.', 'info'))}
              onReadAgain={() => run('readAgain', {}, () => flag('Report read again', 'The match and the filings are up to date.', 'info'))}
            />
          </Box>
        </TabPanel>
        <TabPanel><Box xcss={tabBody}><Activity items={r.history} /></Box></TabPanel>
      </Tabs>

      <ModalTransition>
        {confirm?.kind === 'confirm' ? (
          <Modal onClose={() => setConfirm(null)}>
            <ModalHeader><ModalTitle>{`Confirm ${confirm.c.fleetId}?`}</ModalTitle></ModalHeader>
            <ModalBody>
              <Stack space="space.100">
                <Text>{`Links ${confirm.c.fleetId} to ${r.issueKey}, works out the required filings and adds an internal note.`}</Text>
                <Text color="color.text.subtle">{[confirm.c.event?.typeText, confirm.c.event?.when, confirm.c.event?.lengthText].filter(Boolean).join(' · ')}</Text>
              </Stack>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirm(null)}>Cancel</Button>
              <LoadingButton appearance="primary" isLoading={busy} onClick={() => run('confirm', { eventId: confirm.c.eventId }, () => flag(`${confirm.c.fleetId} confirmed`, 'Required filings are up to date.'))}>Confirm vehicle</LoadingButton>
            </ModalFooter>
          </Modal>
        ) : null}
        {confirm?.kind === 'file' ? (
          <Modal onClose={() => setConfirm(null)}>
            <ModalHeader><ModalTitle>{`Create ${confirm.duties.length} filing${confirm.duties.length === 1 ? '' : 's'}?`}</ModalTitle></ModalHeader>
            <ModalBody>
              <Stack space="space.100">
                <Text>{`Each becomes a sub-task of ${r.issueKey} with its due date, the rule and the prepared CSV row.`}</Text>
                <List type="unordered">
                  {confirm.duties.map((d) => <ListItem key={d.id}>{`${d.title}${d.due ? `, ${d.due.label}` : ''}`}</ListItem>)}
                </List>
              </Stack>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirm(null)}>Cancel</Button>
              <LoadingButton appearance="primary" isLoading={busy} onClick={() => run('createFilings', { dutyIds: confirm.duties.map((d) => d.id) }, (res) => flag('Filings created', (res.created || []).map((c) => c.key).join(', ') || 'Nothing new to create.'))}>Create filings</LoadingButton>
            </ModalFooter>
          </Modal>
        ) : null}
        {confirm?.kind === 'send' ? (
          <Modal onClose={() => setConfirm(null)}>
            <ModalHeader><ModalTitle>Send this reply?</ModalTitle></ModalHeader>
            <ModalBody>
              <Text>The reporter gets it by email and on the portal, from you.</Text>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirm(null)}>Cancel</Button>
              <LoadingButton appearance="primary" isLoading={busy} onClick={() => run('sendReply', { text: confirm.text }, () => flag('Reply sent', 'The reporter will get it by email.'))}>Send reply</LoadingButton>
            </ModalFooter>
          </Modal>
        ) : null}
      </ModalTransition>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
