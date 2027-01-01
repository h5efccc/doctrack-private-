// Things every page uses: top bar, menu, and the demo backend (no server).
const page = document.body.dataset.page;
const main = document.getElementById('main');
const open_pages = ['index', 'register', 'faq', 'privacy', 'terms'];
let me = null;

async function api(route, body) {
  const result = await window.dtMock.api(route, body);
  if (result._status === 401 && !open_pages.includes(page)) location.href = 'index.html';
  return result;
}

// Stops typed text from being treated as page code
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const when = (iso) => new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const $ = (selector) => document.querySelector(selector);
const showError = (text) => { if ($('#error')) $('#error').textContent = text || ''; else if (text) alert(text); };

function fillDepartments(select, skip) {
  return window.dtMock.api('departments').then((list) => {
    select.innerHTML = '<option value="">Select department</option>' +
      list.filter((d) => d !== skip).map((d) => `<option>${esc(d)}</option>`).join('');
  });
}

const link = (file, label) => `<a href="${file}.html" class="${page === file ? 'active' : ''}">${label}</a>`;

async function layout() {
  const user = await api('me');
  me = user.error ? null : user;
  if (!me && !open_pages.includes(page)) return;
  const who = me ? `<span class="who">${esc(me.name)}<small>${esc(me.dept)}</small></span><button id="logout">LOGOUT</button>` : '';
  document.body.insertAdjacentHTML('afterbegin', `<header><a href="${me ? 'dashboard' : 'index'}.html">Document Tracker</a>${who}</header>`);
  if (me) {
    document.body.classList.add('in');
    document.body.insertAdjacentHTML('beforeend', `<nav>
      ${link('dashboard', '<span class="desk">DASHBOARD</span><span class="phone">HOME</span>')}
      ${link('create', 'CREATE<span class="desk"> TRACKER</span>')}
      <span class="desk label">STATUS</span>
      <span class="desk">${link('processing', 'PROCESSING')}${link('completed', 'COMPLETED')}</span>
      ${link('scan', 'SCAN QR')}
      <a href="processing.html" class="phone ${page === 'processing' || page === 'completed' ? 'active' : ''}">STATUS</a>
    </nav>`);
    $('#logout').onclick = async () => { await api('logout', {}); location.href = 'index.html'; };
  }
  main.insertAdjacentHTML('beforeend', '<footer><a href="faq.html">FAQ</a> | <a href="privacy.html">Privacy Policy</a> | <a href="terms.html">Terms and Conditions</a></footer>');
}
const ready = layout().then(() => me);
document.querySelectorAll('.tabs a').forEach((a) => { if (a.getAttribute('href') === page + '.html') a.classList.add('active'); });

// Demo helper on the log in page: one-click sign in as a sample user.
if (page === 'index') {
  const panel = document.createElement('div');
  panel.className = 'card narrow demo-panel';
  panel.innerHTML = `
    <h2>DEMO LOG INS</h2>
    <p class="demo-hint">Click a department to sign in instantly.</p>
    <div class="demo-list">
      <button data-email="maria.santos@gmail.com">MARIA SANTOS &mdash; MEDICAL RECORDS</button>
      <button data-email="juan.delacruz@gmail.com">JUAN DELA CRUZ &mdash; IMAGING SERVICES</button>
      <button data-email="ana.reyes@gmail.com">ANA REYES &mdash; EMERGENCY MEDICINE</button>
      <button data-email="carlo.mendoza@gmail.com">CARLO MENDOZA &mdash; LABORATORY</button>
      <button data-email="grace.lim@gmail.com">GRACE LIM &mdash; ADMITTING</button>
      <button data-email="paolo.bautista@gmail.com">PAOLO BAUTISTA &mdash; PHARMACY</button>
    </div>
    <button id="reset-demo" class="outline">RESET DEMO DATA</button>`;
  document.addEventListener('DOMContentLoaded', () => {
    main.insertAdjacentElement('afterend', panel);
    panel.querySelectorAll('[data-email]').forEach((b) => (b.onclick = async () => {
      window.dtMock.quickLogin(b.dataset.email);
      location.href = 'dashboard.html';
    }));
    panel.querySelector('#reset-demo').onclick = () => {
      window.dtMock.reset();
      location.reload();
    };
  });
}
