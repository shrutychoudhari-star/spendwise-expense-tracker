import { api } from './api.js';
import { renderShell, requirePageUser, showToast } from './ui.js';

initCategories();

async function initCategories() {
  const user = await requirePageUser();
  renderShell('categories', user);

  async function loadCategories() {
    const data = await api.get('/categories?includeArchived=true');
    const tbody = document.getElementById('categories-body');
    tbody.innerHTML = '';

    for (const cat of data.categories || []) {
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      const chip = document.createElement('span');
      chip.className = 'chip';
      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.style.background = cat.color || '#0F766E';
      chip.append(dot, document.createTextNode(cat.name));
      tdName.appendChild(chip);

      const tdType = document.createElement('td');
      tdType.textContent = cat.type;

      const tdStatus = document.createElement('td');
      tdStatus.textContent = cat.isArchived ? 'Archived' : 'Active';

      const tdActions = document.createElement('td');
      tdActions.className = 'num';

      if (cat.isArchived) {
        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'btn btn-secondary btn-sm';
        restoreBtn.textContent = 'Restore';
        restoreBtn.addEventListener('click', async () => {
          await api.put(`/categories/${cat.id}`, { isArchived: false });
          showToast(`Restored ${cat.name}`);
          await loadCategories();
        });
        tdActions.appendChild(restoreBtn);
      } else {
        const archiveBtn = document.createElement('button');
        archiveBtn.type = 'button';
        archiveBtn.className = 'btn btn-secondary btn-sm';
        archiveBtn.textContent = 'Archive';
        archiveBtn.addEventListener('click', async () => {
          await api.del(`/categories/${cat.id}?archive=true`);
          showToast(`Archived ${cat.name}`);
          await loadCategories();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-secondary btn-sm';
        delBtn.style.marginLeft = '6px';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          try {
            await api.del(`/categories/${cat.id}`);
            showToast(`Deleted ${cat.name}`);
            await loadCategories();
          } catch (err) {
            if (err.code === 'CATEGORY_IN_USE') {
              showToast('Category has transactions — click Archive instead.', {
                duration: 5000,
                actionLabel: 'Archive now',
                onAction: async () => {
                  await api.del(`/categories/${cat.id}?archive=true`);
                  showToast(`Archived ${cat.name}`);
                  await loadCategories();
                },
              });
            } else {
              showToast(err.message);
            }
          }
        });

        tdActions.append(archiveBtn, delBtn);
      }

      tr.append(tdName, tdType, tdStatus, tdActions);
      tbody.appendChild(tr);
    }
  }

  document.getElementById('category-create-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('cat-name').value.trim();
    const type = document.getElementById('cat-type').value;
    const color = document.getElementById('cat-color').value;

    try {
      await api.post('/categories', { name, type, color });
      e.target.reset();
      document.getElementById('cat-color').value = '#0F766E';
      showToast('Category created.');
      await loadCategories();
    } catch (err) {
      showToast(err.message || 'Could not create category.');
    }
  });

  await loadCategories();
}
