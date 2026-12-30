const demo = Object.fromEntries(Array.from(document.getElementById('role').options, ({value}) => [value, {username: 'demo.' + value}]));

const organizations = {
  'sebanir-demo': { name: 'Sebanir Demo Pharmacy', branches: [
    { id: 'central', name: 'Central Demo Branch', location: 'Faridpur · Asia/Dhaka' },
    { id: 'north', name: 'North Demo Branch', location: 'Faridpur · Asia/Dhaka' }
  ] },
  'second-demo': { name: 'Riverbend Demo Group', branches: [
    { id: 'riverside', name: 'Riverside Demo Branch', location: 'Dhaka · Asia/Dhaka' }
  ] }
};

const state = { screen: 'login', role: 'owner', scenario: 'normal', organization: 'sebanir-demo', branch: 'central' };
const $ = id => document.getElementById(id);
const screens = ['login', 'mfa', 'context'];
let toastTimer;

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 5200);
}

function showScreen(name) {
  state.screen = name;
  screens.forEach(screen => {
    $(screen + '-screen').hidden = screen !== name;
    const step = document.querySelector(`[data-step="${screen}"]`);
    step.classList.toggle('active', screen === name);
    step.classList.toggle('passed', screens.indexOf(screen) < screens.indexOf(name));
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  const focusTarget = { login: 'username', mfa: 'mfa-code', context: 'organization' }[name];
  requestAnimationFrame(() => $(focusTarget).focus({ preventScroll: true }));
}

function setError(id, message) {
  const element = $(id);
  element.textContent = message;
  element.hidden = !message;
}

function selectRole(role) {
  state.role = role;
  $('role').value = role;
  $('username').value = demo[role].username;
  state.organization = 'sebanir-demo';
  $('organization').value = state.organization;
  renderBranches();
}

function renderBranches() {
  const list = $('branch-list');
  const org = organizations[state.organization];
  const branches = state.role === 'cashier' || state.role === 'pharmacist' ? org.branches.slice(0, 1) : org.branches;
  $('branch-count').textContent = `${branches.length} ${branches.length === 1 ? 'branch' : 'branches'}`;
  list.replaceChildren();
  if (state.scenario === 'empty') {
    const panel = document.createElement('div');
    panel.className = 'state-panel';
    panel.innerHTML = '<h3>No branch access yet</h3><p>Ask an organization administrator to assign a branch to your account.</p>';
    list.append(panel);
    $('open-workspace').disabled = true;
    return;
  }
  if (state.scenario === 'denied') {
    const panel = document.createElement('div');
    panel.className = 'state-panel';
    panel.innerHTML = '<h3>Access denied</h3><p>Your current assignment does not allow this branch. Choose another authorized branch or contact an administrator.</p>';
    list.append(panel);
    $('open-workspace').disabled = true;
    return;
  }
  if (state.scenario === 'error') {
    const panel = document.createElement('div');
    panel.className = 'state-panel';
    panel.innerHTML = '<h3>Could not load branches</h3><p>Something went wrong while loading your workspaces. Try again in a moment.</p><button type="button" class="outline-button" id="retry-branches">Try again</button>';
    list.append(panel);
    $('retry-branches').addEventListener('click', () => setScenario('normal'));
    $('open-workspace').disabled = true;
    return;
  }
  if (state.scenario === 'loading') {
    const panel = document.createElement('div');
    panel.className = 'state-panel';
    panel.setAttribute('role', 'status');
    panel.innerHTML = '<div class="loading-line"></div><div class="loading-line"></div><p>Loading your branches…</p>';
    list.append(panel);
    $('open-workspace').disabled = true;
    return;
  }
  if (!branches.some(branch => branch.id === state.branch)) state.branch = branches[0].id;
  branches.forEach(branch => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'branch-option';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(branch.id === state.branch));
    button.innerHTML = `<span class="radio-mark" aria-hidden="true"></span><span class="branch-option-text"><strong>${branch.name}</strong><small>${branch.location}</small></span><span class="branch-arrow" aria-hidden="true">→</span>`;
    button.addEventListener('click', () => { state.branch = branch.id; renderBranches(); list.querySelector('[aria-checked=true]').focus(); });
    list.append(button);
  });
  $('open-workspace').disabled = false;
}

function setScenario(scenario) {
  state.scenario = scenario;
  document.querySelectorAll('[data-scenario]').forEach(button => button.classList.toggle('scenario-active', button.dataset.scenario === scenario));
  if (scenario === 'expired') {
    $('password').value = '';
    showScreen('login');
    showToast('Your session has expired. Sign in again to continue.');
    return;
  }
  if (scenario !== 'normal') showScreen('context');
  renderBranches();
  if (scenario === 'normal') showToast('Normal branch access restored.');
}

$('login-form').addEventListener('submit', event => {
  event.preventDefault();
  setError('login-error', '');
  if (!$('username').value.trim() || !$('password').value.trim()) {
    setError('login-error', 'Enter a username and any demo password to continue.');
    return;
  }
  state.scenario = 'normal';
  document.querySelectorAll('[data-scenario]').forEach(button => button.classList.toggle('scenario-active', button.dataset.scenario === 'normal'));
  if (state.role === 'owner') showScreen('mfa');
  else { renderBranches(); showScreen('context'); }
});

$('mfa-form').addEventListener('submit', event => {
  event.preventDefault();
  setError('mfa-error', '');
  if (!/^\d{6}$/.test($('mfa-code').value.trim())) {
    setError('mfa-error', 'Enter six digits to continue in this prototype.');
    return;
  }
  renderBranches();
  showScreen('context');
});

$('role').addEventListener('change', event => selectRole(event.target.value));
$('organization').addEventListener('change', event => {
  state.organization = event.target.value;
  renderBranches();
});
$('branch-list').addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return;
  const options = [...$('branch-list').querySelectorAll('[role="radio"]')];
  if (!options.length) return;
  event.preventDefault();
  const current = options.indexOf(document.activeElement);
  const next = (current + (event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
  options[next].click();
});
$('open-workspace').addEventListener('click', () => {
  $('password').value = '';
  $('mfa-code').value = '';
  location.assign('./workspace.html?branch=' + state.branch + '#' + state.role);
});
$('reset-button').addEventListener('click', () => {
  selectRole('owner');
  $('password').value = '';
  $('mfa-code').value = '';
  setError('login-error', '');
  setError('mfa-error', '');
  setScenario('normal');
  showScreen('login');
});
$('toggle-password').addEventListener('click', () => {
  const password = $('password');
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  $('toggle-password').textContent = visible ? 'Hide' : 'Show';
  $('toggle-password').setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
});
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.back)));
document.querySelectorAll('[data-scenario]').forEach(button => button.addEventListener('click', () => setScenario(button.dataset.scenario)));

const query = new URLSearchParams(location.search);
const requestedRole = query.get('role');
selectRole(Object.hasOwn(demo, requestedRole) ? requestedRole : 'owner');
showScreen(query.get('choose') === '1' ? 'context' : 'login');
