import { api } from './api.js';
import { initTheme, showToast } from './ui.js';

initTheme();

const params = new URLSearchParams(window.location.search);
const banner = document.getElementById('auth-banner');
if (params.get('reason') === 'session_expired' && banner) {
  banner.hidden = false;
  banner.textContent = 'Session expired. Please log in again.';
}

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const onboardingCard = document.getElementById('onboarding-card');
const authCard = document.getElementById('auth-card');
const authError = document.getElementById('auth-error');

function setError(message) {
  if (!message) {
    authError.hidden = true;
    authError.textContent = '';
    return;
  }
  authError.hidden = false;
  authError.textContent = message;
}

function switchTab(mode) {
  setError('');
  const isLogin = mode === 'login';
  tabLogin.classList.toggle('active', isLogin);
  tabRegister.classList.toggle('active', !isLogin);
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
}

tabLogin.addEventListener('click', () => switchTab('login'));
tabRegister.addEventListener('click', () => switchTab('register'));

// Check existing valid session
(async () => {
  try {
    await api.get('/auth/me', { skipAuthRedirect: true });
    window.location.href = '/pages/dashboard.html';
  } catch {
    // Not logged in; stay on login page
  }
})();

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setError('');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    await api.post('/auth/login', { email, password }, { skipAuthRedirect: true });
    window.location.href = '/pages/dashboard.html';
  } catch (err) {
    setError(err.message || 'Login failed.');
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setError('');
  const fullName = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  try {
    await api.post(
      '/auth/register',
      { fullName, email, password },
      { skipAuthRedirect: true }
    );
    await startOnboarding();
  } catch (err) {
    setError(err.message || 'Registration failed.');
  }
});

async function startOnboarding() {
  authCard.hidden = true;
  onboardingCard.hidden = false;

  try {
    const catData = await api.get('/categories');
    const listEl = document.getElementById('onboarding-categories');
    listEl.innerHTML = '';
    for (const cat of catData.categories || []) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.style.background = cat.color || '#0F766E';
      chip.append(dot, document.createTextNode(`${cat.name} (${cat.type})`));
      listEl.appendChild(chip);
    }
  } catch {
    // Categories route added in Phase 2; safe fallback during Phase 1
  }
}

document.getElementById('onboarding-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const currency = document.getElementById('onboard-currency').value;
  const monthStart = Number(document.getElementById('onboard-month-start').value);
  const overallBudget = document.getElementById('onboard-overall-budget').value;

  try {
    await api.put('/auth/me', { currency, monthStart });
    if (overallBudget && Number(overallBudget) > 0) {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      await api.put(`/budgets?month=${month}`, {
        overallBudget: Number(overallBudget),
        budgets: [],
      });
    }
    showToast('Account ready!');
    window.location.href = '/pages/dashboard.html';
  } catch (err) {
    showToast(err.message || 'Could not save onboarding settings.');
  }
});
