// Things every page uses: top bar, menu, talking to the server.
const page = document.body.dataset.page;
const main = document.getElementById('main');
const open_pages = ['index', 'register', 'faq', 'privacy', 'terms'];
let me = null;

async function api(route, body) {
  const options = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
  const response = await fetch('/api/' + route, options);
  if (response.status === 401 && !open_pages.includes(page)) location.href = 'index.html';
  return response.json();
}

// Stops typed text from being treated as page code
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const when = (iso) => new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const $ = (selector) => document.querySelector(selector);
const showError = (text) => { if ($('#error')) $('#error').textContent = text || ''; else if (text) alert(text); };

function fillDepartments(select, skip) {
  return api('departments').then((list) => {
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
