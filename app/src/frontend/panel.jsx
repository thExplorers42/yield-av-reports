// The report panel on a desk work item: which vehicle, what the report requires, what the reporter
// said, and the reply. Every suggestion shows its source and can be changed or undone; nothing
// consequential happens without a person's click.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, Lozenge, Button, LoadingButton, SectionMessage, Spinner, TextArea, Link,
  Modal, ModalTransition, ModalHeader, ModalTitle, ModalBody, ModalFooter, List, ListItem, User, Pressable, xcss,
} from '@forge/react';
import { invoke, showFlag } from '@forge/bridge';

const card = xcss({
  padding: 'space.150',
  borderRadius: 'radius.medium',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
  backgroundColor: 'elevation.surface',
});

const ruleBox = xcss({
  padding: 'space.100',
  borderRadius: 'radius.small',
  backgroundColor: 'color.background.neutral',
});

// A plain button, no fill and no padding, so the text inside lines up with the text around it.
const textAction = xcss({
  backgroundColor: 'color.background.neutral.subtle',
  padding: 'space.0',
  borderRadius: 'radius.small',
});

const DUTY_LOZENGE = { required: 'information', check: 'warning', note: 'neutral', 'not-required': 'neutral' };
const DUTY_WORD = { required: 'Required', check: 'Check', note: 'Note', 'not-required': 'Not required' };
const MATCH_LOZENGE = { strong: 'success', possible: 'information', weak: 'neutral' };

function eventsText(n, kind = '') {
  return `${n} ${kind}${n === 1 ? 'event' : 'events'}`;
}

/** Enough rows to show the whole draft at the panel's usual width. */
function rowsFor(text) {
  const rows = String(text || '').split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 72)), 0);
  return Math.min(16, Math.max(6, rows + 1));
}

function flag(title, description, type = 'success') {
  showFlag({ id: `yield-${Date.now()}`, title, description, type, isAutoDismiss: true });
}

function Section({ title, children, aside }) {
  return (
    <Stack space="space.100">
      <Inline spread="space-between" alignBlock="center">
        <Heading size="xsmall" as="h3">{title}</Heading>
        {aside || null}
      </Inline>
      {children}
    </Stack>
  );
}

// A small action that reads as a link: show more, correct a fact, restore. It is a real button
// underneath (Pressable), so it works with the keyboard and screen readers.
function TextAction({ children, onClick, isDisabled = false, size = 'medium' }) {
  return (
    <Pressable xcss={textAction} onClick={onClick} isDisabled={isDisabled}>
      <Text size={size} color={isDisabled ? 'color.text.disabled' : 'color.link'}>{children}</Text>
    </Pressable>
  );
}

function Synthetic({ show }) {
  return show ? <Lozenge appearance="discovery">Synthetic data</Lozenge> : null;
}

// ---------- what the reporter said ----------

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
  const facts = report.facts.filter((f) => !(f.value === false && !f.corrected && f.key !== 'injury'));
  const denied = report.facts.filter((f) => f.value === false && !f.corrected && f.key !== 'injury');
  const quoted = report.facts.filter((f) => f.quote).length;
  return (
    <Section
      title="What the reporter said"
      aside={<LoadingButton appearance="default" spacing="compact" isDisabled={busy} isLoading={reading} onClick={onReadAgain}>Read again</LoadingButton>}
    >
      <Text size="small" color="color.text.subtle">
        {[report.report.requestType, report.report.organization, `received ${report.receivedText}`].filter(Boolean).join(' · ')}
      </Text>
      {quoted ? (
        <Inline>
          <TextAction onClick={() => setShowWords(!showWords)}>
            {showWords ? "Hide the reporter's words" : `Show the reporter's words (${quoted})`}
          </TextAction>
        </Inline>
      ) : null}
      <Stack space={showWords ? 'space.250' : 'space.050'}>
        {facts.map((f) => <FactRow key={f.key} f={f} busy={busy} onCorrect={onCorrect} showWords={showWords} />)}
        {denied.map((f) => <FactRow key={f.key} f={f} busy={busy} onCorrect={onCorrect} showWords={showWords} />)}
      </Stack>
    </Section>
  );
}

// ---------- the vehicle ----------

function EventLine({ e }) {
  if (!e) return null;
  const parts = [e.typeText, e.when, e.lengthText, e.afterwards].filter(Boolean);
  return <Text>{parts.join(' · ')}</Text>;
}

function Candidate({ c, primary, busy, onConfirm, onReject }) {
  return (
    <Box xcss={card}>
      <Stack space="space.100">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Heading size="xsmall" as="h4">{c.fleetId}</Heading>
          <Lozenge appearance={MATCH_LOZENGE[c.confidence] || 'neutral'}>{c.strength}</Lozenge>
          <Synthetic show={c.event?.synthetic} />
        </Inline>
        <EventLine e={c.event} />
        <List type="unordered">
          {c.reasons.map((r, i) => <ListItem key={`${c.eventId}-${i}`}>{r}</ListItem>)}
        </List>
        <Inline space="space.100">
          <Button appearance={primary ? 'primary' : 'default'} isDisabled={busy} onClick={() => onConfirm(c)}>Confirm vehicle</Button>
          <Button appearance="subtle" isDisabled={busy} onClick={() => onReject(c)}>Not this vehicle</Button>
        </Inline>
      </Stack>
    </Box>
  );
}

function Vehicle({ report, busy, onConfirm, onReject, onUnconfirm, onRestore }) {
  const [showOthers, setShowOthers] = useState(false);
  const v = report.vehicle;
  if (v) {
    return (
      <Section title="Vehicle">
        <Box xcss={card}>
          <Stack space="space.100">
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Heading size="xsmall" as="h4">{v.fleetId}</Heading>
              <Lozenge appearance="success">Confirmed</Lozenge>
              <Synthetic show={v.event?.synthetic || v.registry?.synthetic} />
            </Inline>
            <EventLine e={v.event} />
            {v.registry ? (
              <Text size="small" color="color.text.subtle">
                {`${v.registry.make} ${v.registry.model} (${v.registry.year}) · plate ${v.registry.plate} · VIN ${v.registry.vin}`}
              </Text>
            ) : null}
            <Inline space="space.050" alignBlock="center" shouldWrap>
              <Text size="small" color="color.text.subtle">Confirmed by</Text>
              {v.by ? <User accountId={v.by} /> : <Text size="small">a person</Text>}
              {v.via === 'rovo' ? <Text size="small" color="color.text.subtle">through the Rovo agent</Text> : null}
            </Inline>
            <Inline space="space.100">
              <Button appearance="default" spacing="compact" isDisabled={busy} onClick={onUnconfirm}>Undo confirmation</Button>
              <Button appearance="default" spacing="compact" isDisabled={busy} onClick={() => onReject({ eventId: v.event?.eventId, fleetId: v.fleetId })}>Not this vehicle</Button>
            </Inline>
          </Stack>
        </Box>
      </Section>
    );
  }
  const [top, ...others] = report.candidates;
  return (
    <Section title="Vehicle">
      {top ? (
        <Stack space="space.100">
          <Text size="small" color="color.text.subtle">
            {`Found in the fleet's own records: ${eventsText(report.searched.events)} checked within ${report.searched.metres} m and ${report.searched.minutes} minutes of the place and time in the report. A person confirms the match.`}
          </Text>
          <Candidate c={top} primary busy={busy} onConfirm={onConfirm} onReject={onReject} />
          {others.length ? (
            <Inline>
              <TextAction onClick={() => setShowOthers(!showOthers)}>
                {showOthers ? 'Hide the other candidates' : `Other candidates (${others.length})`}
              </TextAction>
            </Inline>
          ) : null}
          {showOthers ? others.map((c) => <Candidate key={c.eventId} c={c} busy={busy} onConfirm={onConfirm} onReject={onReject} />) : null}
        </Stack>
      ) : (
        <SectionMessage appearance="information" title="No vehicle of ours found">
          <Text>
            {`We checked ${eventsText(report.searched.events, 'fleet ')} within ${report.searched.metres} m and ${report.searched.minutes} minutes of the place and time in the report, and none fits. That is an answer too: the reply below says so and asks for the number on the vehicle or a photo.`}
          </Text>
        </SectionMessage>
      )}
      {report.rejected.length ? (
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtle">{`Ruled out by a person: ${report.rejected.length}`}</Text>
          {report.rejected.map((id) => (
            <TextAction key={id} size="small" isDisabled={busy} onClick={() => onRestore(id)}>{`Restore ${id.split('-').slice(0, 2).join('-')}`}</TextAction>
          ))}
        </Inline>
      ) : null}
    </Section>
  );
}

// ---------- what the report requires ----------

function dueText(d) {
  if (!d.due) return null;
  const left = d.due.daysLeft;
  const when = left == null ? '' : left < 0 ? ` (${-left} day${left === -1 ? '' : 's'} ago)` : left === 0 ? ' (today)' : ` (in ${left} day${left === 1 ? '' : 's'})`;
  return `Due ${d.due.label.replace(/^by /, '')}${when}${d.due.package ? ` · ${d.due.package}` : ''}`;
}

// Two lines per duty: what it is, then when it is due and its filing. Why it applies and the rule's own
// words are one click away, so the panel's first screen shows the vehicle and every duty.
function Duty({ d, busy, onFileOne }) {
  const [showWhy, setShowWhy] = useState(false);
  const urgent = d.late || (d.due?.daysLeft != null && d.due.daysLeft <= 7);
  return (
    <Stack space="space.050">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance={DUTY_LOZENGE[d.status]}>{DUTY_WORD[d.status]}</Lozenge>
        <Text weight="semibold">{d.title}</Text>
        {d.late ? <Lozenge appearance="danger">Late</Lozenge> : null}
      </Inline>
      <Inline space="space.150" alignBlock="center" shouldWrap>
        {d.due ? <Text color={urgent && d.status === 'required' ? 'color.text.danger' : 'color.text'}>{dueText(d)}</Text> : null}
        {d.filing ? (
          <Inline space="space.050" alignBlock="center">
            <Lozenge appearance="success">Filing created</Lozenge>
            <Link href={`/browse/${d.filing.key}`}>{d.filing.key}</Link>
          </Inline>
        ) : null}
        <TextAction onClick={() => setShowWhy(!showWhy)}>{showWhy ? 'Hide why' : 'Show why'}</TextAction>
      </Inline>
      {showWhy ? (
        <Box xcss={ruleBox}>
          <Stack space="space.100">
            <List type="unordered">
              {d.reasons.map((r, i) => <ListItem key={`${d.id}-r${i}`}>{r}</ListItem>)}
            </List>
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
      {!d.filing && d.status === 'check' && d.due ? (
        <Inline>
          <Button appearance="default" spacing="compact" isDisabled={busy} onClick={() => onFileOne(d)}>Create filing anyway</Button>
        </Inline>
      ) : null}
    </Stack>
  );
}

function Requires({ report, busy, onCreate, onFileOne }) {
  const [showNot, setShowNot] = useState(false);
  const active = report.duties.filter((d) => d.status !== 'not-required');
  const notRequired = report.duties.filter((d) => d.status === 'not-required');
  const toFile = report.duties.filter((d) => d.status === 'required' && !d.filing);
  return (
    <Section
      title="What this report requires"
      aside={toFile.length ? <Button appearance="primary" isDisabled={busy} onClick={onCreate}>{`Create filings (${toFile.length})`}</Button> : null}
    >
      {!report.vehicle && report.candidates.length ? (
        <Text size="small" color="color.text.subtle">Some duties depend on the vehicle's own record. Confirm the vehicle to settle them.</Text>
      ) : null}
      <Stack space="space.200">
        {active.map((d) => <Duty key={d.id} d={d} busy={busy} onFileOne={onFileOne} />)}
      </Stack>
      {notRequired.length ? (
        <Stack space="space.100">
          <Inline>
            <TextAction onClick={() => setShowNot(!showNot)}>
              {showNot ? 'Hide what is not required' : `Not required (${notRequired.length}), and why`}
            </TextAction>
          </Inline>
          {showNot ? (
            <List type="unordered">
              {notRequired.map((d) => <ListItem key={d.id}>{`${d.title}: ${d.reasons[0]}`}</ListItem>)}
            </List>
          ) : null}
        </Stack>
      ) : null}
    </Section>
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
      <Section title="Reply to reporter">
        <SectionMessage appearance="success" title="Reply sent">
          <Stack space="space.100">
            <Text>{`Sent ${report.reply.sent.when} as a public reply, so the reporter got it by email.`}</Text>
            {report.reply.sent.by ? (
              <Inline space="space.075" alignBlock="center">
                <Text size="small" color="color.text.subtle">By</Text>
                <User accountId={report.reply.sent.by} />
              </Inline>
            ) : null}
          </Stack>
        </SectionMessage>
      </Section>
    );
  }
  return (
    <Section title="Reply to reporter">
      <Text size="small" color="color.text.subtle">A draft from the confirmed facts only. Edit it, then send it as a normal reply.</Text>
      <TextArea value={text} minimumRows={rowsFor(report.reply.draft)} resize="vertical" onChange={(e) => { setText(e.target.value); setEdited(true); }} />
      {report.reply.basis.length ? (
        <Text size="small" color="color.text.subtle">{`Based on: ${report.reply.basis.join('; ')}`}</Text>
      ) : null}
      <Inline space="space.100">
        <Button appearance="primary" isDisabled={busy || text.trim().length < 20} onClick={() => onSend(text)}>Send reply</Button>
        {edited ? <Button appearance="subtle" isDisabled={busy} onClick={() => { setText(report.reply.draft); setEdited(false); }}>Back to the draft</Button> : null}
      </Inline>
    </Section>
  );
}

// ---------- history ----------

function History({ items }) {
  if (!items.length) return null;
  return (
    <Section title="History">
      <Stack space="space.200">
        {items.map((h, i) => (
          <Stack key={`h${i}`} space="space.0">
            <Text size="small">{h.text}</Text>
            <Inline space="space.075" alignBlock="center" shouldWrap>
              <Text size="small" color="color.text.subtlest">{h.when}</Text>
              {h.by ? <User accountId={h.by} /> : null}
            </Inline>
          </Stack>
        ))}
      </Stack>
    </Section>
  );
}

// ---------- the panel ----------

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [doing, setDoing] = useState(null); // the action in progress, so only its button spins
  const [confirm, setConfirm] = useState(null); // { kind, ... } for the confirmation modal
  const tries = useRef(0);

  const load = useCallback(async () => {
    let res;
    try {
      res = await invoke('getReport');
    } catch (e) {
      setError('Yield did not answer in time. Try again in a moment.');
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
      <SectionMessage appearance="error" title="Yield could not load this report">
        <Stack space="space.100">
          <Text>{error}</Text>
          <Inline><LoadingButton isLoading={busy} onClick={retry}>Try again</LoadingButton></Inline>
        </Stack>
      </SectionMessage>
    );
  }
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading</Text></Inline>;
  if (data.state === 'no-desk') {
    return <SectionMessage appearance="information" title="Yield is not set up yet"><Text>An admin creates the report desk from Apps &gt; Yield setup.</Text></SectionMessage>;
  }
  if (data.state === 'not-desk') {
    return <Text color="color.text.subtle">{`Yield reads reports in the ${data.projectKey} desk. This work item is in another project.`}</Text>;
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
      <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Reading the report and checking the fleet records…</Text></Inline>
    ) : (
      <SectionMessage appearance="warning" title="Not read yet">
        <Stack space="space.100">
          <Text>Yield has not finished reading this report.</Text>
          <Inline><LoadingButton isLoading={busy} onClick={() => run('readAgain')}>Read it now</LoadingButton></Inline>
        </Stack>
      </SectionMessage>
    );
  }

  const r = data.report;
  const toFile = r.duties.filter((d) => d.status === 'required' && !d.filing);
  const stateLozenge = r.vehicle ? <Lozenge appearance="success">{`Vehicle ${r.vehicle.fleetId}`}</Lozenge>
    : r.candidates.length ? <Lozenge appearance="information">Needs confirmation</Lozenge>
      : <Lozenge appearance="neutral">No vehicle found</Lozenge>;
  const readBy = r.readBy === 'model and rules' ? 'Read by the language model, checked by rules' : r.readBy === 'rules' ? 'Read by rules' : 'From the City 311 record';

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          {stateLozenge}
          <Text size="small" color="color.text.subtle">{readBy}{r.modelNote ? ` (${r.modelNote})` : ''}</Text>
        </Inline>
        {r.next ? <Text weight="semibold" color={r.next.done ? 'color.text.success' : 'color.text'}>{r.next.text}</Text> : null}
      </Stack>

      {/* The answer first: which vehicle, and what the report requires. Then the facts it rests on. */}
      <Vehicle
        report={r}
        busy={busy}
        onConfirm={(c) => setConfirm({ kind: 'confirm', c })}
        onReject={(c) => run('reject', { eventId: c.eventId }, () => flag('Vehicle ruled out', `${c.fleetId} will not be suggested for this report. You can restore it.`, 'info'))}
        onUnconfirm={() => run('unconfirm', {}, () => flag('Confirmation undone', 'The filings that depend on the vehicle are back to Check.', 'info'))}
        onRestore={(eventId) => run('restore', { eventId })}
      />

      <Requires
        report={r}
        busy={busy}
        onCreate={() => setConfirm({ kind: 'file', duties: toFile })}
        onFileOne={(d) => setConfirm({ kind: 'file', duties: [d] })}
      />

      <Reporter
        report={r}
        busy={busy}
        reading={doing === 'readAgain'}
        onCorrect={(key, value) => run('correct', { key, value }, () => flag('Fact updated', 'The vehicle match and the duties were worked out again.', 'info'))}
        onReadAgain={() => run('readAgain', {}, () => flag('Read again', 'The report was read again against the latest fleet records.', 'info'))}
      />

      <Reply report={r} busy={busy} onSend={(text) => setConfirm({ kind: 'send', text })} />

      <History items={r.history} />

      <ModalTransition>
        {confirm?.kind === 'confirm' ? (
          <Modal onClose={() => setConfirm(null)}>
            <ModalHeader><ModalTitle>{`Confirm ${confirm.c.fleetId}?`}</ModalTitle></ModalHeader>
            <ModalBody>
              <Stack space="space.100">
                <Text>{`This records that ${r.issueKey} is about ${confirm.c.fleetId}. Yield then works out the duties from the vehicle's own record, and adds an internal note.`}</Text>
                <EventLine e={confirm.c.event} />
                <Text size="small" color="color.text.subtle">You can undo this later.</Text>
              </Stack>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirm(null)}>Cancel</Button>
              <LoadingButton appearance="primary" isLoading={busy} onClick={() => run('confirm', { eventId: confirm.c.eventId }, () => flag(`${confirm.c.fleetId} confirmed`, 'The duties now use the vehicle record.'))}>Confirm vehicle</LoadingButton>
            </ModalFooter>
          </Modal>
        ) : null}
        {confirm?.kind === 'file' ? (
          <Modal onClose={() => setConfirm(null)}>
            <ModalHeader><ModalTitle>{`Create ${confirm.duties.length} filing${confirm.duties.length === 1 ? '' : 's'}?`}</ModalTitle></ModalHeader>
            <ModalBody>
              <Stack space="space.100">
                <Text>{`Each becomes a sub-task of ${r.issueKey} with its due date and the rule quoted. Where the regulator has a template, the prepared row is attached as CSV. A person still checks and submits each one.`}</Text>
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
              <Text>The reporter gets it by email and sees it on their request in the portal. It is sent as you, as a normal reply.</Text>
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
