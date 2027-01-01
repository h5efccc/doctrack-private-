const wanted = page === 'processing' ? 'processing' : 'received';

async function show() {
  const rows = (await api('trackers'))
    .flatMap((t) => t.transfers.filter((x) => x.status === wanted).map((x) => ({ t, x })))
    .sort((a, b) => (b.x.receivedAt || b.x.sentAt).localeCompare(a.x.receivedAt || a.x.sentAt));

  $('#list').innerHTML = rows.map(({ t, x }) => `<div class="card">
      <strong>${esc(t.first + ' ' + t.last)}</strong><br>
      <a href="patient.html?no=${t.no}">${t.no}</a><br>
      ${wanted === 'processing' ? 'To' : 'Received by'} ${esc(x.to)} | ${x.files} files<br>
      <small>${when(x.receivedAt || x.sentAt)}</small>
      ${wanted === 'processing' && x.to === me.dept ? `<button data-no="${t.no}" data-id="${x.id}">I RECEIVED IT</button>` : ''}
    </div>`).join('') || '<p>Nothing here yet.</p>';

  document.querySelectorAll('[data-id]').forEach((b) => (b.onclick = async () => {
    const result = await api('receive', { no: b.dataset.no, id: b.dataset.id });
    await show();
    showError(result.error);
  }));
}

ready.then(() => me && show());
