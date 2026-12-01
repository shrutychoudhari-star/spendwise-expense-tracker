import { api } from './api.js';
import { renderShell, requirePageUser, showToast, toggleTheme } from './ui.js';

initSettings();

async function initSettings() {
  const user = await requirePageUser();
  renderShell('settings', user);

  document.getElementById('set-name').value = user.fullName;
  document.getElementById('set-currency').value = user.currency;
  document.getElementById('set-month-start').value = String(user.monthStart);

  const themeBtn = document.getElementById('toggle-theme-btn');
  function syncThemeLabel() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    themeBtn.textContent = current === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  }
  syncThemeLabel();

  themeBtn.addEventListener('click', () => {
    toggleTheme();
    syncThemeLabel();
  });

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await api.put('/auth/me', {
        fullName: document.getElementById('set-name').value.trim(),
        currency: document.getElementById('set-currency').value,
        monthStart: Number(document.getElementById('set-month-start').value),
      });
      renderShell('settings', data.user);
      showToast('Profile settings saved.');
    } catch (err) {
      showToast(err.message || 'Could not save settings.');
    }
  });

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('cur-password').value;
    const newPassword = document.getElementById('new-password').value;
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      e.target.reset();
      showToast('Password updated.');
    } catch (err) {
      showToast(err.message || 'Could not change password.');
    }
  });
}
