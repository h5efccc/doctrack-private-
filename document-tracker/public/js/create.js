ready.then(() => me && fillDepartments($('select[name=to]'), me.dept));

$('#form').onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  let result = await api('create', data);
  if (result.duplicate) {
    const yes = confirm(`A tracker for this name already exists (${result.duplicate}).\n\nPress OK only if this is a DIFFERENT patient.`);
    if (!yes) return (location.href = 'patient.html?no=' + result.duplicate);
    result = await api('create', { ...data, sameName: true });
  }
  if (result.error) return showError(result.error);
  showError('');
  $('#form').hidden = true;
  $('#done').innerHTML = `<div class="card center">
    <h2>Created and sent</h2>
    ${qrLabel(result.no)}
    <p class="error">Print the QR code and stick it on the chart.</p>
    <button onclick="print()">PRINT QR CODE</button>
    <a class="button outline" href="patient.html?no=${result.no}">OPEN PATIENT RECORD</a>
  </div>`;
};

function qrLabel(no) {
  const qr = qrcode(0, 'M');
  qr.addData(no);
  qr.make();
  return `<div class="label-print">${qr.createSvgTag({ cellSize: 6, margin: 12 })}<b>${no}</b></div>`;
}
