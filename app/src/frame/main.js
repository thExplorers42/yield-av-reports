// The page inside the Frame. It asks the screen for its picture, draws it, and says when a vehicle
// is picked. It holds no data of its own and requests nothing but the photo tiles bundled next to it.
import { events, view } from '@forge/bridge';
import { drawMatch, drawDeadlines } from './draw.js';

const root = document.getElementById('picture');
let current = null;
let drawnWidth = 0;

function draw() {
  const width = root.clientWidth;
  if (!current || !width) return;
  drawnWidth = width;
  root.innerHTML = current.kind === 'deadlines' ? drawDeadlines(current.data, width) : drawMatch(current.data, width, current.selected, current.aerial);
}

function pick(target) {
  const id = target.closest?.('[data-pick]')?.getAttribute('data-pick');
  if (id) events.emit('yield.pick', { eventId: id });
}

root.addEventListener('click', (e) => pick(e.target));
root.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  pick(e.target);
});
new ResizeObserver(() => { if (root.clientWidth !== drawnWidth) draw(); }).observe(root);

view.theme.enable().catch(() => {});
events.on('yield.picture', (picture) => { current = picture; draw(); });
events.emit('yield.ready');
