ready.then(async () => {
  if (!me) return;
  const no = new URLSearchParams(location.search).get('no') || '';
  const t = await api('tracker?no=' + encodeURIComponent(no));
  if (t.error) return ($('#record').innerHTML = `<p class="error">${esc(t.error)}</p>`);
  const steps = [...t.history].reverse()
    .map((h) => `<li><strong>${esc(h.title)}</strong><br>${when(h.at)}<br><small>${esc(h.detail)}</small></li>`).join('');
  $('#record').innerHTML = `
    <h1>${esc(t.first + ' ' + t.last)}</h1>
    <p>${t.no} | Tracking history</p>
    <ul class="timeline">${steps}</ul>
    <a class="button" href="patient.html?no=${t.no}">SEND FILES</a>`;
});
