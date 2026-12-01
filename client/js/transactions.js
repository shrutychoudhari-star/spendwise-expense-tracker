import { api } from './api.js';
import { formatMoney, renderShell, requirePageUser, showToast, todayIso } from './ui.js';

export function setupTransactionModal({ categories, onSaved, onBudgetAlert }) {
  let backdrop = document.getElementById('txn-modal-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'txn-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="txn-modal-title">
        <div class="card-header">
          <h2 id="txn-modal-title" class="card-title">Add Transaction</h2>
          <button id="txn-modal-close" type="button" class="btn btn-secondary btn-sm" aria-label="Close">✕</button>
        </div>
        <div id="txn-modal-error" class="alert alert-error" role="alert" hidden></div>
        <form id="txn-modal-form" class="form-grid">
          <div class="segmented" role="group" aria-label="Transaction type">
            <button id="txn-type-expense" type="button" class="active" data-type="expense">Expense</button>
            <button id="txn-type-income" type="button" data-type="income">Income</button>
          </div>
          <div class="field">
            <label for="txn-amount">Amount</label>
            <input id="txn-amount" class="input" type="number" step="0.01" min="0.01" required placeholder="0.00" />
          </div>
          <div class="form-row">
            <div class="field">
              <label for="txn-category">Category</label>
              <select id="txn-category" class="select" required></select>
            </div>
            <div class="field">
              <label for="txn-date">Date</label>
              <input id="txn-date" class="input" type="date" required />
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="txn-note">Note</label>
              <input id="txn-note" class="input" type="text" maxlength="255" placeholder="Optional note" />
            </div>
            <div class="field">
              <label for="txn-method">Payment Method</label>
              <select id="txn-method" class="select">
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="bank">Bank</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
            <button id="txn-cancel-btn" type="button" class="btn btn-secondary">Cancel</button>
            <button id="txn-save-btn" type="submit" class="btn btn-primary">Save</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  let currentType = 'expense';
  let editingId = null;

  const titleEl = document.getElementById('txn-modal-title');
  const errorEl = document.getElementById('txn-modal-error');
  const form = document.getElementById('txn-modal-form');
  const btnExpense = document.getElementById('txn-type-expense');
  const btnIncome = document.getElementById('txn-type-income');
  const amountInput = document.getElementById('txn-amount');
  const categorySelect = document.getElementById('txn-category');
  const dateInput = document.getElementById('txn-date');
  const noteInput = document.getElementById('txn-note');
  const methodSelect = document.getElementById('txn-method');

  function populateCategories(type, selectedId = null) {
    const filtered = categories.filter((c) => c.type === type && (!c.isArchived || c.id === selectedId));
    categorySelect.innerHTML = '';
    for (const c of filtered) {
      const opt = document.createElement('option');
      opt.value = String(c.id);
      opt.textContent = c.isArchived ? `${c.name} (Archived)` : c.name;
      if (selectedId && c.id === selectedId) opt.selected = true;
      categorySelect.appendChild(opt);
    }
  }

  function setType(type, selectedCategoryId = null) {
    currentType = type;
    btnExpense.classList.toggle('active', type === 'expense');
    btnIncome.classList.toggle('active', type === 'income');
    populateCategories(type, selectedCategoryId);
  }

  function close() {
    backdrop.hidden = true;
    editingId = null;
    errorEl.hidden = true;
  }

  function open(txn = null) {
    errorEl.hidden = true;
    if (txn) {
      editingId = txn.id;
      titleEl.textContent = 'Edit Transaction';
      setType(txn.type, txn.categoryId);
      amountInput.value = String(txn.amount);
      dateInput.value = txn.txnDate;
      noteInput.value = txn.note || '';
      methodSelect.value = txn.paymentMethod || 'cash';
    } else {
      editingId = null;
      titleEl.textContent = 'Add Transaction';
      setType('expense');
      amountInput.value = '';
      dateInput.value = todayIso();
      noteInput.value = '';
      methodSelect.value = 'upi';
    }
    backdrop.hidden = false;
    setTimeout(() => amountInput.focus(), 20);
  }

  btnExpense.addEventListener('click', () => setType('expense'));
  btnIncome.addEventListener('click', () => setType('income'));
  document.getElementById('txn-modal-close').addEventListener('click', close);
  document.getElementById('txn-cancel-btn').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) {
      close();
    }
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (
      (e.key === 'n' || e.key === 'N') &&
      !['input', 'textarea', 'select'].includes(tag) &&
      backdrop.hidden
    ) {
      e.preventDefault();
      open(null);
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.hidden = true;

    const payload = {
      type: currentType,
      amount: Number(amountInput.value),
      categoryId: Number(categorySelect.value),
      txnDate: dateInput.value,
      note: noteInput.value.trim(),
      paymentMethod: methodSelect.value,
    };

    try {
      const data = editingId
        ? await api.put(`/transactions/${editingId}`, payload)
        : await api.post('/transactions', payload);

      close();
      showToast(editingId ? 'Transaction updated.' : 'Transaction added.');
      if (data.budgetAlert && typeof onBudgetAlert === 'function') {
        onBudgetAlert(data.budgetAlert);
      }
      if (typeof onSaved === 'function') {
        await onSaved(data);
      }
    } catch (err) {
      errorEl.hidden = false;
      errorEl.textContent = err.message || 'Could not save transaction.';
    }
  });

  return { open, close, updateCategories: (next) => { categories = next; } };
}

// Page controller when loaded on /pages/transactions.html
if (document.body?.dataset?.page === 'transactions') {
  initTransactionsPage();
}

async function initTransactionsPage() {
  const user = await requirePageUser();
  renderShell('transactions', user);

  const catRes = await api.get('/categories?includeArchived=true');
  const categories = catRes.categories || [];

  const filterCat = document.getElementById('filter-category');
  for (const cat of categories) {
    const opt = document.createElement('option');
    opt.value = String(cat.id);
    opt.textContent = `${cat.name} (${cat.type})`;
    filterCat.appendChild(opt);
  }

  let currentPage = 1;
  let pendingDeleteId = null;
  const deleteModal = document.getElementById('delete-modal-backdrop');

  async function loadTransactions(page = 1) {
    currentPage = page;
    const params = new URLSearchParams({ page: String(page), limit: '25' });
    const from = document.getElementById('filter-from').value;
    const to = document.getElementById('filter-to').value;
    const categoryId = filterCat.value;
    const paymentMethod = document.getElementById('filter-method').value;
    const search = document.getElementById('filter-search').value.trim();

    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (categoryId) params.set('categoryId', categoryId);
    if (paymentMethod) params.set('paymentMethod', paymentMethod);
    if (search) params.set('search', search);

    const data = await api.get(`/transactions?${params.toString()}`);
    renderRows(data.items, data.pagination);
  }

  function renderRows(items, pagination) {
    const tbody = document.getElementById('txn-table-body');
    const emptyEl = document.getElementById('txn-empty');
    const pageInfo = document.getElementById('txn-page-info');
    tbody.innerHTML = '';

    if (!items || items.length === 0) {
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      for (const item of items) {
        const tr = document.createElement('tr');

        const tdDate = document.createElement('td');
        tdDate.textContent = item.txnDate;

        const tdCat = document.createElement('td');
        const chip = document.createElement('span');
        chip.className = 'chip';
        const dot = document.createElement('span');
        dot.className = 'chip-dot';
        dot.style.background = item.categoryColor || '#0F766E';
        chip.append(dot, document.createTextNode(item.categoryName));
        tdCat.appendChild(chip);

        const tdNote = document.createElement('td');
        tdNote.textContent = item.note || '—';

        const tdMethod = document.createElement('td');
        tdMethod.textContent = item.paymentMethod.toUpperCase();

        const tdAmt = document.createElement('td');
        tdAmt.className = `num ${item.type === 'income' ? 'text-income' : 'text-expense'}`;
        const sign = item.type === 'income' ? '+' : '−';
        tdAmt.textContent = `${sign}${formatMoney(item.amount, user.currency)}`;

        const tdActions = document.createElement('td');
        tdActions.className = 'num';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-secondary btn-sm';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => modal.open(item));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-secondary btn-sm';
        delBtn.style.marginLeft = '6px';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          pendingDeleteId = item.id;
          deleteModal.hidden = false;
        });

        tdActions.append(editBtn, delBtn);
        tr.append(tdDate, tdCat, tdNote, tdMethod, tdAmt, tdActions);
        tbody.appendChild(tr);
      }
    }

    pageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages} (${pagination.total} entries)`;
    document.getElementById('prev-page-btn').disabled = pagination.page <= 1;
    document.getElementById('next-page-btn').disabled = pagination.page >= pagination.totalPages;
  }

  const modal = setupTransactionModal({
    categories,
    onSaved: () => loadTransactions(currentPage),
    onBudgetAlert: (alert) => {
      showToast(
        `${alert.categoryName} budget at ${alert.usedPct}% (${alert.status.label})`,
        { duration: 5000 }
      );
    },
  });

  document.getElementById('add-txn-btn').addEventListener('click', () => modal.open(null));
  document.getElementById('mobile-add-btn')?.addEventListener('click', () => modal.open(null));
  document.getElementById('empty-add-btn')?.addEventListener('click', () => modal.open(null));

  document.getElementById('txn-filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    loadTransactions(1);
  });

  document.getElementById('reset-filters-btn').addEventListener('click', () => {
    document.getElementById('txn-filter-form').reset();
    loadTransactions(1);
  });

  document.getElementById('prev-page-btn').addEventListener('click', () => {
    if (currentPage > 1) loadTransactions(currentPage - 1);
  });
  document.getElementById('next-page-btn').addEventListener('click', () => {
    loadTransactions(currentPage + 1);
  });

  document.getElementById('cancel-delete-btn').addEventListener('click', () => {
    pendingDeleteId = null;
    deleteModal.hidden = true;
  });

  document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    const idToDelete = pendingDeleteId;
    pendingDeleteId = null;
    deleteModal.hidden = true;

    try {
      const deletedData = await api.del(`/transactions/${idToDelete}`);
      const deletedTxn = deletedData.transaction;
      await loadTransactions(currentPage);

      showToast('Transaction deleted.', {
        duration: 5000,
        actionLabel: 'Undo',
        onAction: async () => {
          await api.post('/transactions', {
            type: deletedTxn.type,
            amount: deletedTxn.amount,
            categoryId: deletedTxn.categoryId,
            txnDate: deletedTxn.txnDate,
            note: deletedTxn.note,
            paymentMethod: deletedTxn.paymentMethod,
          });
          showToast('Transaction restored.');
          await loadTransactions(currentPage);
        },
      });
    } catch (err) {
      showToast(err.message || 'Delete failed.');
    }
  });

  await loadTransactions(1);
}
