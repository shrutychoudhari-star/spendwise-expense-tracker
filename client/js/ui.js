import { api } from './api.js';

export function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  return next;
}

export function formatMoney(amount, currency = 'INR') {
  const num = Number(amount || 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function currentMonthIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function escapeText(value) {
  return String(value ?? '');
}

function getToastContainer() {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  return stack;
}

export function showToast(message, options = {}) {
  const stack = getToastContainer();
  const toast = document.createElement('div');
  toast.className = 'toast';

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;
  toast.appendChild(msgSpan);

  if (options.actionLabel && typeof options.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary btn-sm';
    btn.textContent = options.actionLabel;
    btn.addEventListener('click', () => {
      options.onAction();
      toast.remove();
    });
    toast.appendChild(btn);
  }

  stack.appendChild(toast);
  const duration = options.duration ?? 3500;
  setTimeout(() => {
    toast.remove();
  }, duration);
}

export function renderShell(activePage, user) {
  initTheme();
  const header = document.getElementById('app-header');
  if (!header) return;

  const links = [
    { id: 'dashboard', label: 'Dashboard', href: '/pages/dashboard.html' },
    { id: 'transactions', label: 'Transactions', href: '/pages/transactions.html' },
    { id: 'budgets', label: 'Budgets', href: '/pages/budgets.html' },
    { id: 'reports', label: 'Reports', href: '/pages/reports.html' },
    { id: 'categories', label: 'Categories', href: '/pages/categories.html' },
    { id: 'settings', label: 'Settings', href: '/pages/settings.html' },
  ];

  header.className = 'topbar';
  header.innerHTML = '';

  const inner = document.createElement('div');
  inner.className = 'topbar-inner';

  const brand = document.createElement('a');
  brand.className = 'brand';
  brand.href = '/pages/dashboard.html';
  brand.innerHTML = '<span class="brand-mark">₹</span><span>Expense Tracker</span>';

  const nav = document.createElement('nav');
  nav.className = 'nav-links';
  nav.setAttribute('aria-label', 'Primary');

  for (const item of links) {
    const a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    a.className = `nav-link${item.id === activePage ? ' active' : ''}`;
    nav.appendChild(a);
  }

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.alignItems = 'center';
  actions.style.gap = '8px';

  if (user) {
    const nameBadge = document.createElement('span');
    nameBadge.className = 'text-muted';
    nameBadge.style.fontSize = '0.875rem';
    nameBadge.textContent = user.fullName;
    actions.appendChild(nameBadge);
  }

  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'btn btn-secondary btn-sm';
  logoutBtn.textContent = 'Log out';
  logoutBtn.addEventListener('click', async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      window.location.href = '/index.html';
    }
  });
  actions.appendChild(logoutBtn);

  inner.append(brand, nav, actions);
  header.appendChild(inner);
}

export async function requirePageUser() {
  const data = await api.get('/auth/me');
  return data.user;
}
