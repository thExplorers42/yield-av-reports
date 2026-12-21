// Every prop shows the time in the report. Open a prop with ?t=19:40 (San Francisco time, 24 h) to match the raised report.
const [h, m] = (new URLSearchParams(location.search).get('t') || '02:40').split(':').map(Number);
document.querySelectorAll('[data-t]').forEach((e) => {
  const x = (h * 60 + m + Number(e.dataset.t) + 2880) % 1440, H = Math.floor(x / 60), M = String(x % 60).padStart(2, '0');
  e.textContent = e.dataset.f === '24' ? `${String(H).padStart(2, '0')}:${M}` : `${H % 12 || 12}:${M} ${H < 12 ? 'AM' : 'PM'}`;
});
