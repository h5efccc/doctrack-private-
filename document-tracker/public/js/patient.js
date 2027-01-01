const no = new URLSearchParams(location.search).get('no');

async function show() {
  const t = await api('tracker?no=' + encodeURIComponent(no));
  if (t.error) return ($('#record').innerHTML = `<p class="error">${esc(t.error)}</p>`);
  const mine = t.held[me.dept] || 0;
  const here = Object.entries(t.held).filter(([, n]) => n > 0)
    .map(([dept, n]) => `<div class="card"><strong>${esc(dept)}</strong><br>${n} files | Here</div>`).join('');
  const waiting = t.transfers.filter((x) => x.status === 'processing').map((x) => `<div class="card">
      <strong>${esc(x.to)}</strong><br>${x.files} files | Processing<br><small>Sent ${when(x.sentAt)} by ${esc(x.sentBy)}, ${esc(x.from)}</small>
      ${x.to === me.dept ? `<button data-do="receive" data-id="${x.id}">I RECEIVED IT</button>` : ''}
      ${x.from === me.dept ? `<button class="outline" data-do="undo" data-id="${x.id}">UNDO SEND</button>` : ''}
    </div>`).join('');

  const qr = qrcode(0, 'M');
  qr.addData(t.no);
  qr.make();

  $('#record').innerHTML = `
    <h1>${esc(t.first + ' ' + t.last)}</h1>
    <p>${t.no} | ${t.total} files</p>
    <a class="button outline" href="history.html?no=${t.no}">VIEW HISTORY</a>
    ${here}${waiting}
    <p class="error" id="error"></p>
    ${mine ? `<form id="send" class="card">
      <h2>SEND FILES</h2>
      <label>HOW MANY FILES?<input name="files" type="number" min="1" max="${mine}" value="${mine}" required></label>
      <label>SEND TO<select name="to" required></select></label>
      <button>SEND</button>
    </form>` : ''}
    <div class="label-print center">${qr.createSvgTag({ cellSize: 4, margin: 8 })}<b>${t.no}</b></div>
    <button class="outline" onclick="print()">PRINT QR CODE</button>`;

  if (mine) {
    fillDepartments($('select[name=to]'), me.dept);
    $('#send').onsubmit = (event) => {
      event.preventDefault();
      act('send', Object.fromEntries(new FormData(event.target)));
    };
  }
  document.querySelectorAll('[data-do]').forEach((b) => (b.onclick = () => act(b.dataset.do, { id: b.dataset.id })));
}

async function act(route, data) {
  const result = await api(route, { no, ...data });
  await show();
  showError(result.error);
}

ready.then(() => me && show());
