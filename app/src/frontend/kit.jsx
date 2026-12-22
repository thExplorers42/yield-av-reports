// Pieces the three screens share: the header, the first-run tour, the drawn picture, small styles.
import React, { useCallback, useEffect, useState } from 'react';
import { Box, Stack, Inline, Heading, Text as PlainText, Button, LoadingButton, Lozenge, SectionMessage, Spinner, Frame, Pressable, xcss } from '@forge/react';
import { invoke, events, showFlag } from '@forge/bridge';

export const card = xcss({
  padding: 'space.200',
  borderRadius: 'radius.large',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
  backgroundColor: 'elevation.surface',
  height: '100%',
});

const spotOn = xcss({
  padding: 'space.100',
  borderRadius: 'radius.large',
  borderWidth: 'border.width.selected',
  borderStyle: 'solid',
  borderColor: 'color.border.discovery',
});

const spotOff = xcss({ width: '100%' });

const tourCard = xcss({
  padding: 'space.200',
  borderRadius: 'radius.large',
  backgroundColor: 'color.background.discovery',
});

const dot = { width: '8px', height: '8px', borderRadius: 'radius.full' };
const dotOn = xcss({ ...dot, backgroundColor: 'color.background.discovery.bold' });
const dotOff = xcss({ ...dot, backgroundColor: 'color.background.neutral' });

const plain = xcss({ backgroundColor: 'color.background.neutral.subtle', padding: 'space.0', borderRadius: 'radius.small' });

const column = xcss({ width: '100%' });

/** Jira puts a paragraph gap between neighbouring Texts; in its own Box each one keeps the Stack's spacing. */
export function Text(props) {
  return <Box><PlainText {...props} /></Box>;
}

/** Equal columns in a row (UI Kit has no Grid). `per` starts a new row after that many. */
export function Columns({ children, per = 4, space = 'space.150' }) {
  const items = React.Children.toArray(children);
  const rows = [];
  for (let i = 0; i < items.length; i += per) rows.push(items.slice(i, i + per));
  return (
    <Stack space={space}>
      {rows.map((cells, r) => (
        <Inline key={r} space={space} alignBlock="stretch">
          {[...cells, ...(rows.length > 1 ? Array(per - cells.length).fill(null) : [])].map((c, i) => <Box key={i} xcss={column}>{c}</Box>)}
        </Inline>
      ))}
    </Stack>
  );
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function flag(title, description, type = 'success') {
  showFlag({ id: `yield-${Date.now()}`, title, description, type, isAutoDismiss: true });
}

/** A small action that reads as a link, and is a real button underneath. */
export function TextAction({ children, onClick, isDisabled = false, size = 'medium' }) {
  return (
    <Pressable xcss={plain} onClick={onClick} isDisabled={isDisabled}>
      <Text size={size} color={isDisabled ? 'color.text.disabled' : 'color.link'}>{children}</Text>
    </Pressable>
  );
}

// ---------- what every screen starts with, and how it waits or fails ----------

const centred = xcss({ paddingBlock: 'space.300', width: '100%' });

/** The top line of a screen: what to do next (or that all is done), and the tour. */
export function TopLine({ tone = 'next', text, tour, children }) {
  const [label, appearance] = { next: ['Next', 'information'], late: ['Late', 'danger'], done: ['Done', 'success'] }[tone];
  return (
    <Inline spread="space-between" alignBlock="center" space="space.200">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance={appearance}>{label}</Lozenge>
        <Text weight="semibold">{text}</Text>
      </Inline>
      <Inline space="space.100" alignBlock="center">
        <TourButton tour={tour} />
        {children}
      </Inline>
    </Inline>
  );
}

export function Loading({ text }) {
  return (
    <Box xcss={centred}>
      <Inline space="space.100" alignBlock="center" alignInline="center"><Spinner size="small" /><Text color="color.text.subtle">{text}</Text></Inline>
    </Box>
  );
}

/** Something did not load: what happened, and a button that tries again. */
export function Problem({ title, text, onRetry, appearance = 'error', action = 'Try again' }) {
  const [busy, setBusy] = useState(false);
  const retry = async () => {
    setBusy(true);
    try { await onRetry(); } finally { setBusy(false); }
  };
  return (
    <SectionMessage appearance={appearance} title={title}>
      <Stack space="space.150">
        <Text>{text}</Text>
        <Inline><LoadingButton isLoading={busy} onClick={retry}>{action}</LoadingButton></Inline>
      </Stack>
    </SectionMessage>
  );
}

// ---------- the first-run tour ----------

/**
 * The tour of one screen. It opens by itself the first time a person sees the screen, and "Take the
 * tour" opens it again. `onStep` lets the screen show the part a step is about.
 */
export function useTour(steps, ready, onStep) {
  const [at, setAt] = useState(null);
  const go = useCallback((i) => {
    setAt(i);
    if (i != null) onStep?.(steps[i]);
  }, [steps, onStep]);
  useEffect(() => {
    if (!ready) return undefined;
    let live = true;
    invoke('tourState').then((res) => { if (live && res && res.seen === false) go(0); }).catch(() => {});
    return () => { live = false; };
  }, [ready]);
  const finish = () => {
    setAt(null);
    invoke('tourDone').catch(() => {});
  };
  return { at, step: at == null ? null : steps[at], count: steps.length, go, finish };
}

export function TourCard({ tour }) {
  if (!tour.step) return null;
  const last = tour.at === tour.count - 1;
  return (
    <Box xcss={tourCard}>
      <Stack space="space.100">
        <Heading size="xsmall" as="h3">{tour.step.title}</Heading>
        <Text>{tour.step.text}</Text>
        <Inline spread="space-between" alignBlock="center">
          <Inline space="space.075" alignBlock="center">
            {Array.from({ length: tour.count }, (_, i) => <Box key={i} xcss={i === tour.at ? dotOn : dotOff} />)}
          </Inline>
          <Inline space="space.050">
            {last ? null : <Button appearance="subtle" spacing="compact" onClick={tour.finish}>Skip</Button>}
            {tour.at > 0 ? <Button appearance="subtle" spacing="compact" onClick={() => tour.go(tour.at - 1)}>Back</Button> : null}
            <Button appearance="primary" spacing="compact" onClick={() => (last ? tour.finish() : tour.go(tour.at + 1))}>{last ? 'Got it' : 'Next'}</Button>
          </Inline>
        </Inline>
      </Stack>
    </Box>
  );
}

export function TourButton({ tour }) {
  return <Button appearance="subtle" spacing="compact" iconBefore="question-circle" isDisabled={Boolean(tour.step)} onClick={() => tour.go(0)}>Take the tour</Button>;
}

/** Outlines the part of the screen the current tour step is about. */
export function Spot({ tour, name, children }) {
  return <Box xcss={tour.step?.spot === name ? spotOn : spotOff}>{children}</Box>;
}

// ---------- the drawn picture ----------

/** The Frame that draws `picture`; it asks for the picture once it has loaded. */
export function Picture({ picture, height, onPick }) {
  useEffect(() => {
    const send = () => events.emit('yield.picture', picture).catch(() => {});
    send();
    const subs = [events.on('yield.ready', send)];
    if (onPick) subs.push(events.on('yield.pick', (e) => onPick(e?.eventId)));
    return () => { subs.forEach((s) => s.then((x) => x.unsubscribe()).catch(() => {})); };
  }, [picture, onPick]);
  return <Frame resource="picture" height={`${height}px`} width="100%" />;
}
