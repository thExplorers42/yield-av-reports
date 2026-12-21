// Draws a UI Kit component tree (the forgeDoc the app's screens send to the host, saved by
// scripts/render-ui.mjs) with the Atlaskit components UI Kit is built on, so a screen can be looked
// at without the Atlassian host. An approximation: the real host adds its own frame and fonts.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Box, Stack, Inline, Text, Pressable, xcss } from '@atlaskit/primitives';
import Heading from '@atlaskit/heading';
import Button from '@atlaskit/button';
import LoadingButton from '@atlaskit/button/loading-button';
import DynamicTable from '@atlaskit/dynamic-table';
import EmptyState from '@atlaskit/empty-state';
import { Label, HelperMessage } from '@atlaskit/form';
import Link from '@atlaskit/link';
import Lozenge from '@atlaskit/lozenge';
import Modal, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage from '@atlaskit/section-message';
import Spinner from '@atlaskit/spinner';
import TextArea from '@atlaskit/textarea';
import Textfield from '@atlaskit/textfield';
import Toggle from '@atlaskit/toggle';
import Avatar from '@atlaskit/avatar';
import Tabs, { Tab, TabList, TabPanel } from '@atlaskit/tabs';
import { ProgressTracker } from '@atlaskit/progress-tracker';
import ProgressBar, { SuccessProgressBar } from '@atlaskit/progress-bar';
import { Grid } from '@atlaskit/primitives';
import { drawMatch, drawDeadlines } from '../../app/src/frame/draw.js';
import '../../app/static/picture/picture.css';
import light from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-light.js';
import spacing from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-spacing.js';
import typography from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-typography.js';
import shape from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-shape.js';

const style = document.createElement('style');
style.textContent = [light, spacing, typography, shape].join('\n') + `
  body { margin: 0; font-family: var(--ds-font-family-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif); font: var(--ds-font-body); color: var(--ds-text); background: var(--ds-surface); }
  ul.ak-list, ol.ak-list { margin: 0; padding-inline-start: 24px; }
  ul.ak-list li + li, ol.ak-list li + li { margin-top: 4px; }
`;
document.head.appendChild(style);

const noop = () => {};
const pick = (p, keys) => Object.fromEntries(keys.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));

function textOf(node) {
  if (!node) return '';
  if (node.type === 'String') return node.props.text;
  return (node.children || []).map(textOf).join('');
}

function FileCard({ fileName }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: '1px solid var(--ds-border)', borderRadius: 6, background: 'var(--ds-surface)' }}>
      <div style={{ width: 32, height: 40, borderRadius: 3, background: 'var(--ds-background-success-bold)', color: 'var(--ds-text-inverse)', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 4, boxSizing: 'border-box' }}>CSV</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={fileName}>{fileName}</div>
        <div style={{ font: 'var(--ds-font-body-small)', color: 'var(--ds-text-subtle)' }}>CSV</div>
      </div>
      <Button appearance="subtle" spacing="compact">Download</Button>
    </div>
  );
}

// The Frame's page, drawn in place with the same code and stylesheet.
function Picture({ height }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const p = window.__PICTURE__;
    if (p) ref.current.innerHTML = p.kind === 'deadlines' ? drawDeadlines(p.data, ref.current.clientWidth) : drawMatch(p.data, ref.current.clientWidth, p.selected);
  }, []);
  return <div ref={ref} style={{ height }} />;
}

function table(node, key) {
  const head = (node.children || []).find((c) => c.type === 'ContentWrapper' && c.props?.name === 'head');
  const rows = (node.children || []).find((c) => c.type === 'ContentWrapper' && c.props?.name === 'rows');
  const empty = (node.children || []).find((c) => c.type === 'ContentWrapper' && c.props?.name === 'emptyView');
  const cell = (c, i) => ({ key: c.props?.cellKey ?? i, content: (c.children || []).map((x, j) => draw(x, j)), isSortable: c.props?.isSortable, width: c.props?.width });
  return (
    <DynamicTable
      key={key}
      head={head ? { cells: (head.children || []).map(cell) } : undefined}
      rows={(rows?.children || []).map((r, i) => ({ key: r.props?.rowKey ?? String(i), cells: (r.children || []).map(cell) }))}
      rowsPerPage={node.props?.rowsPerPage}
      emptyView={empty ? <>{(empty.children || []).map((x, j) => draw(x, j))}</> : undefined}
      defaultPage={1}
    />
  );
}

function draw(node, key) {
  if (!node) return null;
  if (node.type === 'String') return node.props.text;
  const p = node.props || {};
  const kids = (node.children || []).map((c, i) => draw(c, i));
  switch (node.type) {
    case 'Root': return <React.Fragment key={key}>{kids}</React.Fragment>;
    case 'Box': return <Box key={key} xcss={p.xcss ? xcss(typeof p.xcss === 'string' ? JSON.parse(p.xcss) : p.xcss) : undefined} {...pick(p, ['padding', 'backgroundColor'])}>{kids}</Box>;
    case 'Stack': return <Stack key={key} {...pick(p, ['space', 'alignInline', 'alignBlock', 'grow', 'spread'])}>{kids}</Stack>;
    case 'Inline': return <Inline key={key} {...pick(p, ['space', 'alignBlock', 'alignInline', 'spread', 'shouldWrap', 'rowSpace', 'separator', 'grow'])}>{kids}</Inline>;
    case 'Text': return <Text key={key} {...pick(p, ['size', 'color', 'weight', 'align', 'maxLines', 'as'])}>{kids}</Text>;
    case 'Heading': return <Heading key={key} size={p.size || 'medium'} as={p.as}>{kids}</Heading>;
    case 'Button': return <Button key={key} {...pick(p, ['appearance', 'spacing', 'isDisabled', 'isSelected', 'shouldFitContainer'])} onClick={noop}>{kids}</Button>;
    case 'LoadingButton': return <LoadingButton key={key} {...pick(p, ['appearance', 'spacing', 'isDisabled', 'isLoading', 'isSelected', 'shouldFitContainer'])} onClick={noop}>{kids}</LoadingButton>;
    case 'Pressable': return <Pressable key={key} isDisabled={p.isDisabled} onClick={noop} xcss={p.xcss ? xcss(typeof p.xcss === 'string' ? JSON.parse(p.xcss) : p.xcss) : undefined}>{kids}</Pressable>;
    case 'Lozenge': return <Lozenge key={key} {...pick(p, ['appearance', 'isBold', 'maxWidth'])}>{kids}</Lozenge>;
    case 'SectionMessage': return <SectionMessage key={key} {...pick(p, ['appearance', 'title'])}>{kids}</SectionMessage>;
    case 'Grid': return <Grid key={key} {...pick(p, ['templateColumns', 'gap', 'columnGap', 'rowGap', 'alignItems'])}>{kids}</Grid>;
    case 'Tabs': return <Tabs key={key} id={p.id} selected={p.selected} onChange={noop}>{kids}</Tabs>;
    case 'TabList': return <TabList key={key}>{kids}</TabList>;
    case 'Tab': return <Tab key={key}>{kids}</Tab>;
    case 'TabPanel': return <TabPanel key={key}>{kids}</TabPanel>;
    case 'ProgressTracker': return <ProgressTracker key={key} items={p.items} spacing={p.spacing} label={p.label} animated={false} />;
    case 'ProgressBar': return p.appearance === 'success' ? <SuccessProgressBar key={key} value={p.value} /> : <ProgressBar key={key} value={p.value} />;
    case 'Frame': return <Picture key={key} height={p.height} />;
    case 'LinkButton': return <Button key={key} {...pick(p, ['appearance', 'spacing'])}>{kids}</Button>;
    case 'Spinner': return <Spinner key={key} size={p.size} />;
    case 'Textfield': return <Textfield key={key} {...pick(p, ['isCompact', 'placeholder', 'width', 'isDisabled', 'isInvalid', 'id'])} value={p.value ?? ''} onChange={noop} />;
    case 'TextArea': return <TextArea key={key} {...pick(p, ['placeholder', 'isDisabled', 'resize', 'minimumRows', 'maxHeight', 'id'])} value={p.value ?? ''} onChange={noop} />;
    case 'Label': return <Label key={key} htmlFor={p.labelFor}>{kids}</Label>;
    case 'HelperMessage': return <HelperMessage key={key}>{kids}</HelperMessage>;
    case 'Link': return <Link key={key} href={p.href || '#'} target={p.openNewTab ? '_blank' : undefined}>{kids}</Link>;
    case 'List': return p.type === 'ordered' ? <ol key={key} className="ak-list">{kids}</ol> : <ul key={key} className="ak-list">{kids}</ul>;
    case 'ListItem': return <li key={key}>{kids}</li>;
    case 'DynamicTable': return table(node, key);
    case 'EmptyState': return <EmptyState key={key} header={p.header} description={p.description} />;
    case 'FileCard': return <FileCard key={key} fileName={p.fileName} />;
    case 'Toggle': return <Toggle key={key} id={p.id} isChecked={Boolean(p.isChecked)} onChange={noop} />;
    case 'User': return <Inline key={key} space="space.075" alignBlock="center"><Avatar size="xsmall" /><Text>A desk agent</Text></Inline>;
    case 'ModalTransition': return <ModalTransition key={key}>{kids}</ModalTransition>;
    case 'Modal': return <Modal key={key} width={p.width} onClose={noop}>{kids}</Modal>;
    case 'ModalHeader': return <ModalHeader key={key}>{kids}</ModalHeader>;
    case 'ModalTitle': return <ModalTitle key={key}>{kids}</ModalTitle>;
    case 'ModalBody': return <ModalBody key={key}>{kids}</ModalBody>;
    case 'ModalFooter': return <ModalFooter key={key}>{kids}</ModalFooter>;
    default:
      return <span key={key} style={{ outline: '2px dashed red' }} title={`unmapped ${node.type}`}>{`[${node.type}] ${textOf(node)}`}</span>;
  }
}

const root = createRoot(document.getElementById('root'));
root.render(<>{draw(window.__DOC__, 'root')}</>);
