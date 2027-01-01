ready.then(async () => {
  if (!me) return;
  $('#hello').textContent = 'Hello, ' + me.name;
  const trackers = await api('trackers');
  const all = trackers.flatMap((t) => t.transfers);
  $('#processing').textContent = all.filter((t) => t.status === 'processing').length;
  $('#completed').textContent = all.filter((t) => t.status === 'received').length;

  $('#search').onsubmit = async (event) => {
    event.preventDefault();
    const q = new FormData(event.target).get('q').trim().toLowerCase();
    const found = (await api('trackers')).filter((t) => `${t.no} ${t.first} ${t.last}`.toLowerCase().includes(q));
    if (found.length === 1) return (location.href = 'history.html?no=' + found[0].no);
    $('#results').innerHTML = found.map((t) => `<a class="card" href="history.html?no=${t.no}"><strong>${esc(t.first + ' ' + t.last)}</strong><br>${t.no}</a>`).join('') || '<p class="error">No patient found.</p>';
  };
});
