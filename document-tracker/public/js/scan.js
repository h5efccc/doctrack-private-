let camera = null;

async function openRecord(no) {
  const t = await api('tracker?no=' + encodeURIComponent(no.trim()));
  if (t.error) return showError(t.error);
  showError('');
  const waiting = t.transfers.filter((x) => x.status === 'processing');
  $('#found').innerHTML = `<div class="card">
    <small>CHART FOUND</small>
    <h2>${esc(t.first + ' ' + t.last)}</h2>
    <p>${t.no}</p>
    ${waiting.map((x) => `<p>${x.files} files for ${esc(x.to)}<br><small>Sent ${when(x.sentAt)} by ${esc(x.sentBy)}</small></p>
      ${x.to === me.dept ? `<button data-id="${x.id}">I RECEIVED IT</button>` : ''}`).join('')}
    <a class="button outline" href="patient.html?no=${t.no}">OPEN PATIENT RECORD</a>
    <a class="button outline" href="history.html?no=${t.no}">VIEW HISTORY</a>
  </div>`;
  document.querySelectorAll('[data-id]').forEach((b) => (b.onclick = async () => {
    const result = await api('receive', { no: t.no, id: b.dataset.id });
    await openRecord(t.no);
    showError(result.error);
  }));
}

// Live camera only works on localhost or https. The photo button works everywhere.
if (window.isSecureContext && navigator.mediaDevices) $('#live').hidden = false;

$('#live').onclick = async () => {
  camera = camera || new Html5Qrcode('camera');
  $('#live').hidden = true;
  try {
    await camera.start({ facingMode: 'environment' }, { fps: 10, qrbox: 220 }, async (text) => {
      await camera.stop();
      $('#live').hidden = false;
      openRecord(text);
    });
  } catch {
    $('#live').hidden = false;
    showError('Camera could not open. Use the photo button or type the number.');
  }
};

$('#photo').onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (camera && camera.isScanning) await camera.stop();
    camera = camera || new Html5Qrcode('camera');
    openRecord(await camera.scanFile(file, false));
  } catch {
    showError('No QR code found in that photo. Move closer and try again.');
  }
  event.target.value = '';
};

$('#form').onsubmit = (event) => {
  event.preventDefault();
  openRecord(new FormData(event.target).get('no'));
};
