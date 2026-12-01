/**
 * SpendWise - Personal Expense Tracker & Finance Manager
 * Complete Application Logic, State Management, Charts, and Dual-Mode Data Persistence
 */

// Global Application State
const AppState = {
  transactions: [],
  budgets: [],
  goals: [],
  categories: [],
  recurring: [],
  notifications: [],
  activeView: 'dashboard',
  theme: localStorage.getItem('spendwise_theme') || 'light',
  backendConnected: false,
  calendarDate: new Date(),
  selectedCalendarDay: null,
  editingTxId: null,
  charts: {
    incomeExpense: null,
    categoryBreakdown: null,
    spendingTrend: null,
    analyticsDayOfWeek: null,
    analyticsSavingsGrowth: null,
  },
  filters: {
    search: '',
    type: 'all',
    category: 'all',
    period: 'this-month',
    dateFrom: '',
    dateTo: '',
    method: 'all',
    sort: 'date-desc',
  }
};

// Default Categories definition
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Salary', type: 'income', icon: 'briefcase', color: '#10B981', is_default: 1 },
  { id: 'cat-2', name: 'Freelancing', type: 'income', icon: 'laptop', color: '#06B6D4', is_default: 1 },
  { id: 'cat-3', name: 'Investments', type: 'income', icon: 'trending-up', color: '#3B82F6', is_default: 1 },
  { id: 'cat-4', name: 'Food', type: 'expense', icon: 'utensils', color: '#EF4444', is_default: 1 },
  { id: 'cat-5', name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#EC4899', is_default: 1 },
  { id: 'cat-6', name: 'Travel', type: 'expense', icon: 'plane', color: '#F59E0B', is_default: 1 },
  { id: 'cat-7', name: 'Bills', type: 'expense', icon: 'file-text', color: '#8B5CF6', is_default: 1 },
  { id: 'cat-8', name: 'Rent', type: 'expense', icon: 'home', color: '#6366F1', is_default: 1 },
  { id: 'cat-9', name: 'Entertainment', type: 'expense', icon: 'film', color: '#A855F7', is_default: 1 },
  { id: 'cat-10', name: 'Healthcare', type: 'expense', icon: 'heart-pulse', color: '#14B8A6', is_default: 1 },
  { id: 'cat-11', name: 'Education', type: 'expense', icon: 'book-open', color: '#3B82F6', is_default: 1 },
  { id: 'cat-12', name: 'Other', type: 'expense', icon: 'tag', color: '#6B7280', is_default: 1 },
];

// Rich Sample Data Fallback
const SAMPLE_DATA = {
  transactions: [
    { id: 'tx-01', title: 'Monthly Salary Credit', amount: 95000.0, type: 'income', category: 'Salary', date: '2026-11-01', payment_method: 'Bank Transfer', notes: 'TechCorp salary for November', created_at: '2026-11-01 09:30:00' },
    { id: 'tx-02', title: 'Apartment Rent Payment', amount: 22000.0, type: 'expense', category: 'Rent', date: '2026-11-01', payment_method: 'Bank Transfer', notes: 'Rent to landlord Mr. Sharma', created_at: '2026-11-01 10:15:00' },
    { id: 'tx-03', title: 'Grocery Shopping - Nature Basket', amount: 3850.0, type: 'expense', category: 'Food', date: '2026-11-03', payment_method: 'Card', notes: 'Monthly kitchen groceries', created_at: '2026-11-03 14:20:00' },
    { id: 'tx-04', title: 'Electricity & Water Bill', amount: 2450.0, type: 'expense', category: 'Bills', date: '2026-11-04', payment_method: 'UPI', notes: 'Bescom monthly bill payment', created_at: '2026-11-04 18:00:00' },
    { id: 'tx-05', title: 'Freelance UI Design Project', amount: 28000.0, type: 'income', category: 'Freelancing', date: '2026-11-06', payment_method: 'UPI', notes: 'Fintech mobile app wireframes', created_at: '2026-11-06 16:45:00' },
    { id: 'tx-06', title: 'Weekend Dinner with Friends', amount: 2150.0, type: 'expense', category: 'Food', date: '2026-11-08', payment_method: 'UPI', notes: 'Burmese Kitchen celebration', created_at: '2026-11-08 21:10:00' },
    { id: 'tx-07', title: 'Fuel - Shell Petrol Pump', amount: 1800.0, type: 'expense', category: 'Travel', date: '2026-11-10', payment_method: 'Card', notes: 'Car tank full refill', created_at: '2026-11-10 11:30:00' },
    { id: 'tx-08', title: 'Myntra Winter Clothing Sale', amount: 4320.0, type: 'expense', category: 'Shopping', date: '2026-11-12', payment_method: 'Card', notes: 'Jackets and sweater', created_at: '2026-11-12 19:40:00' },
    { id: 'tx-09', title: 'Dental Checkup & Cleaning', amount: 1800.0, type: 'expense', category: 'Healthcare', date: '2026-11-15', payment_method: 'UPI', notes: 'Routine dental cleaning', created_at: '2026-11-15 11:00:00' },
    { id: 'tx-10', title: 'Stock Dividend Payout', amount: 3450.0, type: 'income', category: 'Investments', date: '2026-11-16', payment_method: 'Bank Transfer', notes: 'Q3 dividend credit from TCS', created_at: '2026-11-16 12:00:00' },
    { id: 'tx-11', title: 'Swiggy Food Delivery', amount: 680.0, type: 'expense', category: 'Food', date: '2026-11-18', payment_method: 'UPI', notes: 'Biryani dinner', created_at: '2026-11-18 20:30:00' },
    { id: 'tx-12', title: 'Movie Night - IMAX Tickets', amount: 1100.0, type: 'expense', category: 'Entertainment', date: '2026-11-20', payment_method: 'Card', notes: 'Weekend movie with popcorn', created_at: '2026-11-20 18:15:00' },
    { id: 'tx-13', title: 'Online Python & AI Course', amount: 1499.0, type: 'expense', category: 'Education', date: '2026-11-22', payment_method: 'Card', notes: 'Udemy certification course', created_at: '2026-11-22 15:40:00' },
    { id: 'tx-14', title: 'Metro Card Recharge', amount: 1000.0, type: 'expense', category: 'Travel', date: '2026-11-24', payment_method: 'UPI', notes: 'Monthly transit card recharge', created_at: '2026-11-24 09:00:00' },
    { id: 'tx-15', title: 'Consulting Side Gig Payment', amount: 15000.0, type: 'income', category: 'Freelancing', date: '2026-11-26', payment_method: 'Bank Transfer', notes: 'Frontend architectural review', created_at: '2026-11-26 17:30:00' },
    { id: 'tx-16', title: 'Zomato Lunch Order', amount: 450.0, type: 'expense', category: 'Food', date: '2026-11-28', payment_method: 'UPI', notes: 'Office lunch thali', created_at: '2026-11-28 13:10:00' },
    { id: 'tx-17', title: 'Pharmacy Medicines', amount: 850.0, type: 'expense', category: 'Healthcare', date: '2026-11-29', payment_method: 'Cash', notes: 'Vitamins and first aid refill', created_at: '2026-11-29 18:20:00' },
    { id: 'tx-18', title: 'October Salary Credit', amount: 95000.0, type: 'income', category: 'Salary', date: '2026-10-01', payment_method: 'Bank Transfer', notes: 'TechCorp monthly salary', created_at: '2026-10-01 09:30:00' },
    { id: 'tx-19', title: 'October Rent Payment', amount: 22000.0, type: 'expense', category: 'Rent', date: '2026-10-01', payment_method: 'Bank Transfer', notes: 'October flat rental', created_at: '2026-10-01 10:00:00' },
    { id: 'tx-20', title: 'Diwali Festival Gifts & Sweets', amount: 8500.0, type: 'expense', category: 'Shopping', date: '2026-10-18', payment_method: 'Card', notes: 'Diwali festive shopping', created_at: '2026-10-18 16:00:00' },
    { id: 'tx-21', title: 'October Food & Dining', amount: 11200.0, type: 'expense', category: 'Food', date: '2026-10-25', payment_method: 'Card', notes: 'Monthly dining', created_at: '2026-10-25 20:00:00' },
    { id: 'tx-22', title: 'Freelance Website Delivery', amount: 32000.0, type: 'income', category: 'Freelancing', date: '2026-10-28', payment_method: 'Bank Transfer', notes: 'Final milestone payment', created_at: '2026-10-28 17:00:00' },
    { id: 'tx-23', title: 'September Salary Credit', amount: 95000.0, type: 'income', category: 'Salary', date: '2026-09-01', payment_method: 'Bank Transfer', notes: 'TechCorp monthly salary', created_at: '2026-09-01 09:30:00' },
    { id: 'tx-24', title: 'September Rent Payment', amount: 22000.0, type: 'expense', category: 'Rent', date: '2026-09-01', payment_method: 'Bank Transfer', notes: 'September rent', created_at: '2026-09-01 10:00:00' },
    { id: 'tx-25', title: 'September Expenses Cumulative', amount: 28400.0, type: 'expense', category: 'Food', date: '2026-09-28', payment_method: 'Card', notes: 'Living expenses & bills', created_at: '2026-09-28 19:00:00' },
  ],
  budgets: [
    { id: 'b-overall', category: 'Overall', amount: 65000.0, month: '2026-11' },
    { id: 'b-food', category: 'Food', amount: 12000.0, month: '2026-11' },
    { id: 'b-rent', category: 'Rent', amount: 22000.0, month: '2026-11' },
    { id: 'b-bills', category: 'Bills', amount: 8000.0, month: '2026-11' },
    { id: 'b-shopping', category: 'Shopping', amount: 7000.0, month: '2026-11' },
    { id: 'b-travel', category: 'Travel', amount: 5000.0, month: '2026-11' },
    { id: 'b-ent', category: 'Entertainment', amount: 4000.0, month: '2026-11' },
    { id: 'b-health', category: 'Healthcare', amount: 4000.0, month: '2026-11' },
    { id: 'b-other', category: 'Other', amount: 3000.0, month: '2026-11' },
  ],
  goals: [
    { id: 'g-1', title: 'Emergency Fund', target_amount: 150000.0, current_amount: 95000.0, target_date: '2027-03-31', icon: 'shield', color: '#8B5CF6', created_at: '2026-08-01' },
    { id: 'g-2', title: 'MacBook Pro M-Series', target_amount: 130000.0, current_amount: 85000.0, target_date: '2027-01-15', icon: 'laptop', color: '#EC4899', created_at: '2026-09-10' },
    { id: 'g-3', title: 'Goa Year-End Vacation', target_amount: 40000.0, current_amount: 36000.0, target_date: '2026-12-25', icon: 'palmtree', color: '#F59E0B', created_at: '2026-10-01' },
  ],
  recurring: [
    { id: 'r-1', title: 'House Rent', amount: 22000.0, type: 'expense', category: 'Rent', frequency: 'Monthly', next_date: '2026-12-01', payment_method: 'Bank Transfer', notes: 'Monthly flat rental', last_processed: '2026-11-01' },
    { id: 'r-2', title: 'Monthly Salary', amount: 95000.0, type: 'income', category: 'Salary', frequency: 'Monthly', next_date: '2026-12-01', payment_method: 'Bank Transfer', notes: 'TechCorp credit', last_processed: '2026-11-01' },
    { id: 'r-3', title: 'WiFi & Fiber Broadband', amount: 1199.0, type: 'expense', category: 'Bills', frequency: 'Monthly', next_date: '2026-12-05', payment_method: 'UPI', notes: 'Airtel Xstream Fiber', last_processed: '2026-11-05' },
    { id: 'r-4', title: 'Netflix & Spotify Subscriptions', amount: 799.0, type: 'expense', category: 'Entertainment', frequency: 'Monthly', next_date: '2026-12-10', payment_method: 'Card', notes: 'Family plan subscriptions', last_processed: '2026-11-10' },
  ]
};

// ============================================================================
// FORMATTING UTILITIES (INR & DD-MM-YYYY)
// ============================================================================

function formatINR(val) {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(num);
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return '--';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      // YYYY-MM-DD -> DD-MM-YYYY
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return dateStr;
  }
}

function getTodayISO() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentMonthISO() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center space-x-2.5 px-4 py-3 rounded-2xl shadow-xl border text-sm font-semibold transition-all duration-300 transform translate-y-2 opacity-0 ${
    type === 'success' 
      ? 'bg-white dark:bg-darkbg-700 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
      : type === 'danger'
      ? 'bg-white dark:bg-darkbg-700 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
      : 'bg-white dark:bg-darkbg-700 text-brand-600 dark:text-brand-300 border-purple-200 dark:border-slate-700'
  }`;

  const iconName = type === 'success' ? 'check-circle' : type === 'danger' ? 'alert-triangle' : 'info';
  toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4"></i><span>${message}</span>`;
  container.appendChild(toast);

  if (window.lucide) lucide.createIcons();

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ============================================================================
// DATA PERSISTENCE & API LAYER (DUAL-MODE)
// ============================================================================

async function initAppData() {
  try {
    const res = await fetch('/api/data', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      AppState.transactions = data.transactions || [];
      AppState.budgets = data.budgets || [];
      AppState.goals = data.goals || [];
      AppState.categories = data.categories && data.categories.length ? data.categories : DEFAULT_CATEGORIES;
      AppState.recurring = data.recurring || [];
      AppState.backendConnected = true;
      updateBackendStatus(true);
      refreshApp();
      return;
    }
  } catch (err) {
    console.warn('Backend API unreachable, using local storage:', err);
  }

  // Fallback to LocalStorage
  AppState.backendConnected = false;
  updateBackendStatus(false);
  loadFromLocalStorage();
  refreshApp();
}

function updateBackendStatus(connected) {
  const pill = document.getElementById('db-status-pill');
  const text = document.getElementById('db-status-text');
  if (!pill || !text) return;

  if (connected) {
    pill.className = 'hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40';
    pill.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>SQLite Connected</span>';
  } else {
    pill.className = 'hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 dark:bg-purple-950/40 text-brand-600 dark:text-brand-300 border border-purple-200 dark:border-purple-800/40';
    pill.innerHTML = '<span class="w-2 h-2 rounded-full bg-brand-500"></span><span>Local Persistence</span>';
  }
}

function loadFromLocalStorage() {
  const localTx = localStorage.getItem('spendwise_transactions');
  if (localTx) {
    try {
      AppState.transactions = JSON.parse(localTx);
      AppState.budgets = JSON.parse(localStorage.getItem('spendwise_budgets') || '[]');
      AppState.goals = JSON.parse(localStorage.getItem('spendwise_goals') || '[]');
      AppState.categories = JSON.parse(localStorage.getItem('spendwise_categories') || JSON.stringify(DEFAULT_CATEGORIES));
      AppState.recurring = JSON.parse(localStorage.getItem('spendwise_recurring') || '[]');
      return;
    } catch (e) {
      console.error('Error reading localStorage:', e);
    }
  }

  // Load sample dataset
  AppState.transactions = [...SAMPLE_DATA.transactions];
  AppState.budgets = [...SAMPLE_DATA.budgets];
  AppState.goals = [...SAMPLE_DATA.goals];
  AppState.categories = [...DEFAULT_CATEGORIES];
  AppState.recurring = [...SAMPLE_DATA.recurring];
  saveToLocalStorage();
}

function saveToLocalStorage() {
  localStorage.setItem('spendwise_transactions', JSON.stringify(AppState.transactions));
  localStorage.setItem('spendwise_budgets', JSON.stringify(AppState.budgets));
  localStorage.setItem('spendwise_goals', JSON.stringify(AppState.goals));
  localStorage.setItem('spendwise_categories', JSON.stringify(AppState.categories));
  localStorage.setItem('spendwise_recurring', JSON.stringify(AppState.recurring));
}

// ============================================================================
// NAVIGATION & THEME
// ============================================================================

function navigate(viewName) {
  AppState.activeView = viewName;

  // Hide all views
  const views = ['dashboard', 'transactions', 'budgets', 'analytics', 'goals', 'calendar', 'recurring', 'settings'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.add('hidden');
  });

  // Show active view
  const activeEl = document.getElementById(`view-${viewName}`);
  if (activeEl) activeEl.classList.remove('hidden');

  // Update navigation link highlights
  document.querySelectorAll('.nav-link').forEach(btn => {
    const page = btn.getAttribute('data-page');
    if (page === viewName) {
      btn.className = 'nav-link w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-150 text-brand-700 bg-brand-50 dark:bg-brand-900/30 dark:text-brand-300';
    } else {
      btn.className = 'nav-link w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-150 text-slate-600 dark:text-slate-400 hover:text-brand-600 hover:bg-brand-50/60 dark:hover:bg-slate-800/60';
    }
  });

  // Page titles
  const titles = {
    dashboard: { title: 'Dashboard Overview', subtitle: 'Track, manage and grow your finances in Indian Rupees (₹)' },
    transactions: { title: 'Transaction History', subtitle: 'Search, filter, edit, and export your personal financial records' },
    budgets: { title: 'Budget Management', subtitle: 'Set limits per category, track progress bars, and avoid overspending' },
    analytics: { title: 'Financial Analytics & Insights', subtitle: 'Deep-dive into weekly spending patterns, category shares, and savings growth' },
    goals: { title: 'Savings Goals', subtitle: 'Set milestone targets, deposit money, and celebrate when you hit 100%!' },
    calendar: { title: 'Financial Calendar', subtitle: 'Click any day to view transactions or add new entries' },
    recurring: { title: 'Recurring Bills & Subscriptions', subtitle: 'Automate repeat expenses like rent, WiFi, OTT, insurance, or monthly salary' },
    settings: { title: 'App Settings & Data', subtitle: 'Manage categories, reset demo data, configure currency and preferences' },
  };

  const current = titles[viewName] || titles.dashboard;
  document.getElementById('page-title').innerText = current.title;
  document.getElementById('page-subtitle').innerText = current.subtitle;

  // Close mobile sidebar if open
  closeSidebar();

  // Refresh charts and layout on view change
  if (viewName === 'dashboard') {
    renderDashboardCharts();
  } else if (viewName === 'analytics') {
    renderAnalyticsCharts();
  } else if (viewName === 'calendar') {
    renderCalendar();
  }

  if (window.lucide) lucide.createIcons();
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobile-backdrop');
  if (sidebar.classList.contains('-translate-x-full')) {
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobile-backdrop');
  if (sidebar) sidebar.classList.add('-translate-x-full');
  if (backdrop) backdrop.classList.add('hidden');
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark');
  const newTheme = isDark ? 'light' : 'dark';
  
  if (isDark) {
    html.classList.remove('dark');
    document.getElementById('theme-icon').setAttribute('data-lucide', 'moon');
  } else {
    html.classList.add('dark');
    document.getElementById('theme-icon').setAttribute('data-lucide', 'sun');
  }

  localStorage.setItem('spendwise_theme', newTheme);
  AppState.theme = newTheme;
  if (window.lucide) lucide.createIcons();

  // Re-render charts for dark mode colors
  renderDashboardCharts();
  renderAnalyticsCharts();
}

function applyInitialTheme() {
  if (AppState.theme === 'dark') {
    document.documentElement.classList.add('dark');
    const icon = document.getElementById('theme-icon');
    if (icon) icon.setAttribute('data-lucide', 'sun');
  }
}

// ============================================================================
// CORE DATA CALCULATIONS & REFRESH
// ============================================================================

function refreshApp() {
  renderSummaryCards();
  renderRecentTransactions();
  renderDashboardCharts();
  renderTransactionsTable();
  populateCategorySelects();
  renderBudgetsView();
  renderGoalsView();
  renderAnalyticsView();
  renderCalendar();
  renderRecurringView();
  renderSettingsView();
  generateNotifications();

  // Update transaction counter badge in nav
  const badge = document.getElementById('nav-tx-badge');
  if (badge) badge.innerText = AppState.transactions.length;

  if (window.lucide) lucide.createIcons();
}

function renderSummaryCards() {
  const currentMonth = getCurrentMonthISO(); // e.g. 2026-11
  
  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  let currentMonthIncome = 0;
  let currentMonthExpenses = 0;

  AppState.transactions.forEach(tx => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amt;
      incomeCount++;
      if (tx.date.startsWith(currentMonth)) {
        currentMonthIncome += amt;
      }
    } else {
      totalExpenses += amt;
      expenseCount++;
      if (tx.date.startsWith(currentMonth)) {
        currentMonthExpenses += amt;
      }
    }
  });

  const totalBalance = totalIncome - totalExpenses;
  const totalSavings = Math.max(0, totalBalance);
  const savingsRate = totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 100) : 0;

  // Monthly Budget Calculation
  const overallBudgetObj = AppState.budgets.find(b => b.category.toLowerCase() === 'overall');
  const overallBudgetLimit = overallBudgetObj ? Number(overallBudgetObj.amount) : 65000;
  const budgetRemaining = overallBudgetLimit - currentMonthExpenses;
  const budgetPctUsed = overallBudgetLimit > 0 ? Math.round((currentMonthExpenses / overallBudgetLimit) * 100) : 0;

  // Update DOM elements
  document.getElementById('stat-total-balance').innerText = formatINR(totalBalance);
  document.getElementById('stat-total-income').innerText = formatINR(totalIncome);
  document.getElementById('stat-total-expenses').innerText = formatINR(totalExpenses);
  document.getElementById('stat-total-savings').innerText = formatINR(totalSavings);
  document.getElementById('stat-budget-remaining').innerText = formatINR(budgetRemaining);
  document.getElementById('stat-budget-limit').innerText = formatINR(overallBudgetLimit);
  document.getElementById('stat-income-count').innerText = `${incomeCount} credits`;
  document.getElementById('stat-expense-count').innerText = `${expenseCount} debits`;
  document.getElementById('stat-savings-rate').innerText = `${savingsRate}%`;

  // Sidebar Budget Widget
  const sidebarPct = document.getElementById('sidebar-budget-pct');
  const sidebarBar = document.getElementById('sidebar-budget-bar');
  const sidebarRem = document.getElementById('sidebar-budget-rem');
  if (sidebarPct) sidebarPct.innerText = `${budgetPctUsed}%`;
  if (sidebarBar) sidebarBar.style.width = `${Math.min(100, budgetPctUsed)}%`;
  if (sidebarRem) sidebarRem.innerText = formatINR(budgetRemaining);

  // Current Month Highlights
  const currentMonthExpensesList = AppState.transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));
  const catSums = {};
  currentMonthExpensesList.forEach(t => {
    catSums[t.category] = (catSums[t.category] || 0) + Number(t.amount);
  });
  let topCat = 'None';
  let topCatAmt = 0;
  for (const [c, a] of Object.entries(catSums)) {
    if (a > topCatAmt) {
      topCatAmt = a;
      topCat = c;
    }
  }

  const daysInMonthSoFar = Math.max(1, new Date().getDate());
  const dailyAvg = Math.round(currentMonthExpenses / daysInMonthSoFar);

  document.getElementById('highlight-top-cat').innerText = topCat;
  document.getElementById('highlight-top-cat-amount').innerText = formatINR(topCatAmt);
  document.getElementById('highlight-daily-avg').innerText = `${formatINR(dailyAvg)} / day`;
  document.getElementById('highlight-savings-progress').innerText = savingsRate > 25 ? 'Strong Growth' : 'Moderate';
  document.getElementById('highlight-savings-badge').innerText = `${savingsRate}% saved`;
}

// ============================================================================
// DASHBOARD CHARTS
// ============================================================================

function renderDashboardCharts() {
  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const textColor = isDark ? '#94A3B8' : '#64748B';

  // 1. Income vs Expense Bar Chart (Monthly Aggregations)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const lastMonths = [];
  for (let i = 4; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    lastMonths.push({ key, label, income: 0, expense: 0 });
  }

  AppState.transactions.forEach(t => {
    const tMonth = t.date.substring(0, 7);
    const found = lastMonths.find(m => m.key === tMonth);
    if (found) {
      if (t.type === 'income') found.income += Number(t.amount);
      else found.expense += Number(t.amount);
    }
  });

  const ctxIE = document.getElementById('chart-income-expense');
  if (ctxIE) {
    if (AppState.charts.incomeExpense) AppState.charts.incomeExpense.destroy();
    AppState.charts.incomeExpense = new Chart(ctxIE, {
      type: 'bar',
      data: {
        labels: lastMonths.map(m => m.label),
        datasets: [
          {
            label: 'Income (₹)',
            data: lastMonths.map(m => m.income),
            backgroundColor: '#10B981',
            borderRadius: 8,
            barPercentage: 0.6,
          },
          {
            label: 'Expenses (₹)',
            data: lastMonths.map(m => m.expense),
            backgroundColor: '#EF4444',
            borderRadius: 8,
            barPercentage: 0.6,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatINR(ctx.raw)}`
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11, family: 'Plus Jakarta Sans' } } },
          y: { 
            grid: { color: gridColor }, 
            ticks: { 
              color: textColor, 
              font: { size: 11, family: 'Plus Jakarta Sans' },
              callback: (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`
            } 
          }
        }
      }
    });
  }

  // 2. Category Breakdown Doughnut Chart
  const expenseCatSums = {};
  AppState.transactions.filter(t => t.type === 'expense').forEach(t => {
    expenseCatSums[t.category] = (expenseCatSums[t.category] || 0) + Number(t.amount);
  });

  const catLabels = Object.keys(expenseCatSums);
  const catData = Object.values(expenseCatSums);
  const categoryPalette = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#6366F1', '#A855F7', '#14B8A6', '#F43F5E', '#84CC16'];

  const ctxCat = document.getElementById('chart-category-breakdown');
  if (ctxCat) {
    if (AppState.charts.categoryBreakdown) AppState.charts.categoryBreakdown.destroy();
    AppState.charts.categoryBreakdown = new Chart(ctxCat, {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{
          data: catData,
          backgroundColor: categoryPalette.slice(0, catLabels.length),
          borderWidth: 2,
          borderColor: isDark ? '#151C2C' : '#FFFFFF',
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${formatINR(ctx.raw)}`
            }
          }
        }
      }
    });

    // Populate legend below
    const legendEl = document.getElementById('category-legend');
    if (legendEl) {
      legendEl.innerHTML = catLabels.slice(0, 6).map((cat, idx) => `
        <div class="flex items-center space-x-1.5 truncate">
          <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${categoryPalette[idx % categoryPalette.length]}"></span>
          <span class="truncate font-medium">${cat}</span>
        </div>
      `).join('');
    }
  }

  // 3. Monthly Spending Trend Line Chart
  const ctxTrend = document.getElementById('chart-spending-trend');
  if (ctxTrend) {
    if (AppState.charts.spendingTrend) AppState.charts.spendingTrend.destroy();
    AppState.charts.spendingTrend = new Chart(ctxTrend, {
      type: 'line',
      data: {
        labels: lastMonths.map(m => m.label),
        datasets: [{
          label: 'Spending (₹)',
          data: lastMonths.map(m => m.expense),
          borderColor: '#8B5CF6',
          backgroundColor: isDark ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.08)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#7C3AED',
          pointBorderColor: '#FFFFFF',
          pointRadius: 5,
          pointHoverRadius: 7,
          borderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` Spent: ${formatINR(ctx.raw)}`
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11, family: 'Plus Jakarta Sans' } } },
          y: { 
            grid: { color: gridColor }, 
            ticks: { 
              color: textColor, 
              font: { size: 11, family: 'Plus Jakarta Sans' },
              callback: (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`
            } 
          }
        }
      }
    });
  }
}

// ============================================================================
// RECENT TRANSACTIONS PREVIEW (DASHBOARD)
// ============================================================================

function renderRecentTransactions() {
  const tbody = document.getElementById('dashboard-recent-tx-table');
  if (!tbody) return;

  const recent = [...AppState.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-slate-400">No transactions recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent.map(tx => {
    const isIncome = tx.type === 'income';
    const sign = isIncome ? '+' : '-';
    const colorClass = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
    const badgeBg = isIncome ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-purple-50 text-brand-700 dark:bg-purple-950/50 dark:text-brand-300';

    return `
      <tr class="hover:bg-purple-50/40 dark:hover:bg-slate-800/40 transition-colors">
        <td class="py-3 px-3">
          <div class="font-bold text-slate-800 dark:text-white flex items-center space-x-2">
            <span class="w-2 h-2 rounded-full ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}"></span>
            <span>${escapeHtml(tx.title)}</span>
          </div>
          ${tx.notes ? `<div class="text-[11px] text-slate-400 truncate max-w-xs pl-4">${escapeHtml(tx.notes)}</div>` : ''}
        </td>
        <td class="py-3 px-3">
          <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${badgeBg}">
            ${escapeHtml(tx.category)}
          </span>
        </td>
        <td class="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">
          ${formatDateDisplay(tx.date)}
        </td>
        <td class="py-3 px-3 text-xs text-slate-600 dark:text-slate-300">
          <span class="inline-flex items-center space-x-1">
            <i data-lucide="credit-card" class="w-3 h-3 text-slate-400"></i>
            <span>${escapeHtml(tx.payment_method || 'Cash')}</span>
          </span>
        </td>
        <td class="py-3 px-3 text-right font-mono font-bold ${colorClass}">
          ${sign}${formatINR(tx.amount)}
        </td>
        <td class="py-3 px-3 text-right">
          <button onclick="editTransaction('${tx.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-purple-50 dark:hover:bg-slate-700" title="Edit">
            <i data-lucide="pencil" class="w-4 h-4"></i>
          </button>
          <button onclick="deleteTransaction('${tx.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 ml-1" title="Delete">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// ============================================================================
// TRANSACTIONS MANAGEMENT & FILTERING
// ============================================================================

function applyTransactionFilters() {
  const search = (document.getElementById('tx-search-input')?.value || '').toLowerCase().trim();
  const type = document.getElementById('tx-filter-type')?.value || 'all';
  const category = document.getElementById('tx-filter-category')?.value || 'all';
  const period = document.getElementById('tx-filter-period')?.value || 'all';
  const method = document.getElementById('tx-filter-method')?.value || 'all';
  const sort = document.getElementById('tx-sort-select')?.value || 'date-desc';

  const customDateContainer = document.getElementById('tx-custom-date-container');
  if (customDateContainer) {
    if (period === 'custom') customDateContainer.classList.remove('hidden');
    else customDateContainer.classList.add('hidden');
  }

  const dateFrom = document.getElementById('tx-date-from')?.value || '';
  const dateTo = document.getElementById('tx-date-to')?.value || '';

  AppState.filters = { search, type, category, period, dateFrom, dateTo, method, sort };
  renderTransactionsTable();
}

function resetTransactionFilters() {
  if (document.getElementById('tx-search-input')) document.getElementById('tx-search-input').value = '';
  if (document.getElementById('tx-filter-type')) document.getElementById('tx-filter-type').value = 'all';
  if (document.getElementById('tx-filter-category')) document.getElementById('tx-filter-category').value = 'all';
  if (document.getElementById('tx-filter-period')) document.getElementById('tx-filter-period').value = 'all';
  if (document.getElementById('tx-filter-method')) document.getElementById('tx-filter-method').value = 'all';
  if (document.getElementById('tx-sort-select')) document.getElementById('tx-sort-select').value = 'date-desc';
  if (document.getElementById('tx-date-from')) document.getElementById('tx-date-from').value = '';
  if (document.getElementById('tx-date-to')) document.getElementById('tx-date-to').value = '';
  
  applyTransactionFilters();
}

function getFilteredTransactions() {
  const { search, type, category, period, dateFrom, dateTo, method, sort } = AppState.filters;
  const currentMonth = getCurrentMonthISO();
  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStr = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const currentYearStr = String(now.getFullYear());

  return AppState.transactions.filter(tx => {
    // Search filter
    if (search) {
      const matchTitle = (tx.title || '').toLowerCase().includes(search);
      const matchNotes = (tx.notes || '').toLowerCase().includes(search);
      const matchCat = (tx.category || '').toLowerCase().includes(search);
      const matchMethod = (tx.payment_method || '').toLowerCase().includes(search);
      if (!matchTitle && !matchNotes && !matchCat && !matchMethod) return false;
    }

    // Type filter
    if (type !== 'all' && tx.type !== type) return false;

    // Category filter
    if (category !== 'all' && tx.category !== category) return false;

    // Payment Method filter
    if (method !== 'all' && tx.payment_method !== method) return false;

    // Period filter
    if (period === 'this-month') {
      if (!tx.date.startsWith(currentMonth)) return false;
    } else if (period === 'last-month') {
      if (!tx.date.startsWith(lastMonthStr)) return false;
    } else if (period === 'this-year') {
      if (!tx.date.startsWith(currentYearStr)) return false;
    } else if (period === 'custom') {
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sort === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sort === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sort === 'amount-desc') return Number(b.amount) - Number(a.amount);
    if (sort === 'amount-asc') return Number(a.amount) - Number(b.amount);
    if (sort === 'title-asc') return (a.title || '').localeCompare(b.title || '');
    return 0;
  });
}

function renderTransactionsTable() {
  const tbody = document.getElementById('transactions-full-table');
  const emptyState = document.getElementById('tx-empty-state');
  if (!tbody) return;

  const filtered = getFilteredTransactions();

  // Summary counts
  let filteredIncome = 0;
  let filteredExpense = 0;
  filtered.forEach(t => {
    if (t.type === 'income') filteredIncome += Number(t.amount);
    else filteredExpense += Number(t.amount);
  });

  document.getElementById('tx-filtered-count').innerText = filtered.length;
  document.getElementById('tx-total-filtered-income').innerText = `+${formatINR(filteredIncome)}`;
  document.getElementById('tx-total-filtered-expense').innerText = `-${formatINR(filteredExpense)}`;

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  tbody.innerHTML = filtered.map(tx => {
    const isIncome = tx.type === 'income';
    const sign = isIncome ? '+' : '-';
    const amountColor = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
    const typeBadge = isIncome 
      ? '<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">Income</span>'
      : '<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">Expense</span>';

    return `
      <tr class="hover:bg-purple-50/50 dark:hover:bg-slate-800/50 transition-colors">
        <td class="py-3.5 px-4">
          <div class="font-bold text-slate-800 dark:text-white">${escapeHtml(tx.title)}</div>
          ${tx.notes ? `<div class="text-xs text-slate-400 truncate max-w-sm">${escapeHtml(tx.notes)}</div>` : ''}
        </td>
        <td class="py-3.5 px-4">${typeBadge}</td>
        <td class="py-3.5 px-4">
          <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300">
            ${escapeHtml(tx.category)}
          </span>
        </td>
        <td class="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
          ${formatDateDisplay(tx.date)}
        </td>
        <td class="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
          <span class="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 font-medium">
            <span>${escapeHtml(tx.payment_method || 'Cash')}</span>
          </span>
        </td>
        <td class="py-3.5 px-4 text-right font-mono font-bold ${amountColor}">
          ${sign}${formatINR(tx.amount)}
        </td>
        <td class="py-3.5 px-4 text-center">
          <div class="flex items-center justify-center space-x-1">
            <button onclick="editTransaction('${tx.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-purple-100 dark:hover:bg-slate-700" title="Edit">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteTransaction('${tx.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-100 dark:hover:bg-slate-700" title="Delete">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

// ============================================================================
// TRANSACTION CRUD OPERATIONS
// ============================================================================

function openTransactionModal(editId = null) {
  AppState.editingTxId = editId;
  const modal = document.getElementById('modal-transaction');
  const titleEl = document.getElementById('modal-tx-title');
  const form = document.getElementById('form-transaction');
  form.reset();

  // Populate Categories dropdown
  updateCategoryDropdown();

  if (editId) {
    const tx = AppState.transactions.find(t => t.id === editId);
    if (tx) {
      titleEl.innerText = 'Edit Transaction';
      document.getElementById('tx-input-id').value = tx.id;
      document.getElementById('tx-input-amount').value = tx.amount;
      document.getElementById('tx-input-title').value = tx.title;
      document.getElementById('tx-input-date').value = tx.date;
      document.getElementById('tx-input-notes').value = tx.notes || '';
      setTxType(tx.type);
      document.getElementById('tx-input-category').value = tx.category;

      const radios = document.getElementsByName('payment_method');
      for (const r of radios) {
        if (r.value === tx.payment_method) r.checked = true;
      }
    }
  } else {
    titleEl.innerText = 'Add New Transaction';
    document.getElementById('tx-input-id').value = '';
    document.getElementById('tx-input-date').value = getTodayISO();
    setTxType('expense');
  }

  modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeTransactionModal() {
  document.getElementById('modal-transaction').classList.add('hidden');
  AppState.editingTxId = null;
}

function setTxType(type) {
  document.getElementById('tx-input-type').value = type;
  const btnExp = document.getElementById('tx-btn-type-expense');
  const btnInc = document.getElementById('tx-btn-type-income');

  if (type === 'expense') {
    btnExp.className = 'py-2 text-sm font-bold rounded-xl transition-all bg-white dark:bg-darkbg-800 text-rose-600 shadow-sm';
    btnInc.className = 'py-2 text-sm font-bold rounded-xl transition-all text-slate-600 dark:text-slate-400';
  } else {
    btnInc.className = 'py-2 text-sm font-bold rounded-xl transition-all bg-white dark:bg-darkbg-800 text-emerald-600 shadow-sm';
    btnExp.className = 'py-2 text-sm font-bold rounded-xl transition-all text-slate-600 dark:text-slate-400';
  }

  updateCategoryDropdown();
}

function updateCategoryDropdown() {
  const select = document.getElementById('tx-input-category');
  if (!select) return;
  const currentType = document.getElementById('tx-input-type')?.value || 'expense';

  const relevantCats = AppState.categories.filter(c => c.type === currentType || c.type === 'both');
  select.innerHTML = relevantCats.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
}

async function handleTransactionSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('tx-input-id').value;
  const title = document.getElementById('tx-input-title').value.trim();
  const amount = parseFloat(document.getElementById('tx-input-amount').value);
  const type = document.getElementById('tx-input-type').value;
  const category = document.getElementById('tx-input-category').value;
  const date = document.getElementById('tx-input-date').value;
  const notes = document.getElementById('tx-input-notes').value.trim();

  let payment_method = 'Cash';
  const radios = document.getElementsByName('payment_method');
  for (const r of radios) {
    if (r.checked) payment_method = r.value;
  }

  if (!title || isNaN(amount) || amount <= 0 || !date) {
    showToast('Please fill all required fields correctly', 'danger');
    return;
  }

  const txData = {
    title,
    amount,
    type,
    category,
    date,
    payment_method,
    notes,
    created_at: new Date().toISOString()
  };

  if (AppState.backendConnected) {
    try {
      if (id) {
        // Update
        const res = await fetch(`/api/transactions/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(txData)
        });
        if (res.ok) {
          const updated = await res.json();
          const idx = AppState.transactions.findIndex(t => t.id === id);
          if (idx !== -1) AppState.transactions[idx] = updated;
          showToast('Transaction updated successfully');
        }
      } else {
        // Insert
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(txData)
        });
        if (res.ok) {
          const created = await res.json();
          AppState.transactions.unshift(created);
          showToast('Transaction added successfully');
        }
      }
    } catch (err) {
      console.error('API Error, falling back locally', err);
      saveLocalTransaction(id, txData);
    }
  } else {
    saveLocalTransaction(id, txData);
  }

  closeTransactionModal();
  refreshApp();
}

function saveLocalTransaction(id, txData) {
  if (id) {
    const idx = AppState.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      AppState.transactions[idx] = { ...AppState.transactions[idx], ...txData };
      showToast('Transaction updated');
    }
  } else {
    const newTx = { ...txData, id: `tx-${Date.now()}` };
    AppState.transactions.unshift(newTx);
    showToast('Transaction added');
  }
  saveToLocalStorage();
}

function editTransaction(id) {
  openTransactionModal(id);
}

async function deleteTransaction(id) {
  if (!confirm('Are you sure you want to delete this transaction?')) return;

  if (AppState.backendConnected) {
    try {
      await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }
  }

  AppState.transactions = AppState.transactions.filter(t => t.id !== id);
  saveToLocalStorage();
  showToast('Transaction deleted');
  refreshApp();
}

// Export Transactions as CSV
function exportTransactionsCSV() {
  const filtered = getFilteredTransactions();
  if (filtered.length === 0) {
    showToast('No transactions to export', 'danger');
    return;
  }

  const headers = ['ID', 'Title', 'Type', 'Category', 'Date (DD-MM-YYYY)', 'Payment Method', 'Amount (INR)', 'Notes'];
  const rows = filtered.map(t => [
    t.id,
    `"${(t.title || '').replace(/"/g, '""')}"`,
    t.type,
    `"${(t.category || '').replace(/"/g, '""')}"`,
    formatDateDisplay(t.date),
    t.payment_method || 'Cash',
    t.amount,
    `"${(t.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SpendWise_Transactions_${getTodayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('CSV Exported Successfully');
}

// ============================================================================
// BUDGET MANAGEMENT
// ============================================================================

function renderBudgetsView() {
  const currentMonth = getCurrentMonthISO();
  const currentMonthExpenses = AppState.transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));

  // Category spending aggregation
  const catSpending = {};
  let totalSpent = 0;
  currentMonthExpenses.forEach(t => {
    const amt = Number(t.amount) || 0;
    catSpending[t.category] = (catSpending[t.category] || 0) + amt;
    totalSpent += amt;
  });

  // Overall Budget
  const overallObj = AppState.budgets.find(b => b.category.toLowerCase() === 'overall');
  const overallAmount = overallObj ? Number(overallObj.amount) : 65000;
  const overallPct = overallAmount > 0 ? Math.round((totalSpent / overallAmount) * 100) : 0;
  const overallRem = overallAmount - totalSpent;

  document.getElementById('budget-overall-spent').innerText = formatINR(totalSpent);
  document.getElementById('budget-overall-total').innerText = formatINR(overallAmount);
  document.getElementById('budget-overall-progressbar').style.width = `${Math.min(100, overallPct)}%`;
  document.getElementById('budget-overall-spent-pct').innerText = `${overallPct}% used`;
  document.getElementById('budget-overall-remaining-text').innerText = `${formatINR(overallRem)} remaining`;

  // Status Badge
  const badgeEl = document.getElementById('budget-overall-status-badge');
  if (overallPct >= 100) {
    badgeEl.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse';
    badgeEl.innerText = 'Exceeded Budget!';
  } else if (overallPct >= 80) {
    badgeEl.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300';
    badgeEl.innerText = 'Near Limit (>80%)';
  } else {
    badgeEl.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300';
    badgeEl.innerText = 'Within Budget';
  }

  // Warnings Banner Container
  const warningsContainer = document.getElementById('budget-warnings-container');
  const warnings = [];

  if (overallPct >= 80) {
    warnings.push({
      title: overallPct >= 100 ? 'Overall Budget Exceeded!' : 'Overall Budget Near Limit',
      message: `You have spent ${formatINR(totalSpent)} out of ${formatINR(overallAmount)} (${overallPct}%).`,
      type: overallPct >= 100 ? 'danger' : 'warning'
    });
  }

  // Category Budgets Grid
  const grid = document.getElementById('category-budgets-grid');
  const catBudgets = AppState.budgets.filter(b => b.category.toLowerCase() !== 'overall');

  grid.innerHTML = catBudgets.map(b => {
    const spent = catSpending[b.category] || 0;
    const limit = Number(b.amount) || 0;
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const rem = limit - spent;

    let barColor = 'from-emerald-500 to-teal-400';
    let statusText = 'Safe';
    let statusClass = 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300';

    if (pct >= 100) {
      barColor = 'from-rose-500 to-red-600';
      statusText = 'Exceeded';
      statusClass = 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 font-bold animate-pulse';
      warnings.push({
        title: `${b.category} Budget Exceeded!`,
        message: `Spent ${formatINR(spent)} against limit of ${formatINR(limit)} (${pct}% used).`,
        type: 'danger'
      });
    } else if (pct >= 80) {
      barColor = 'from-amber-400 to-amber-500';
      statusText = 'Warning (>80%)';
      statusClass = 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 font-semibold';
      warnings.push({
        title: `${b.category} Budget Alert`,
        message: `Spent ${formatINR(spent)} of ${formatINR(limit)} (${pct}%). Approaching threshold.`,
        type: 'warning'
      });
    }

    return `
      <div class="card-glass p-5 rounded-2xl flex flex-col justify-between space-y-3">
        <div>
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-800 dark:text-white text-base">${escapeHtml(b.category)}</span>
            <span class="px-2 py-0.5 rounded-full text-xs ${statusClass}">${statusText}</span>
          </div>

          <div class="mt-2 flex items-baseline justify-between text-xs text-slate-500">
            <span>Spent: <strong class="text-slate-800 dark:text-slate-200 font-mono">${formatINR(spent)}</strong></span>
            <span>Limit: <strong class="font-mono">${formatINR(limit)}</strong></span>
          </div>

          <div class="w-full bg-purple-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden mt-2">
            <div class="bg-gradient-to-r ${barColor} h-2.5 rounded-full transition-all duration-500" style="width: ${Math.min(100, pct)}%"></div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-purple-50 dark:border-slate-800 text-xs">
          <span class="font-mono text-slate-500">${pct}% used (${formatINR(rem)} left)</span>
          <button onclick="openBudgetModal('${escapeHtml(b.category)}')" class="text-brand-600 dark:text-brand-400 font-bold hover:underline">
            Edit
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Render warnings banners
  if (warningsContainer) {
    warningsContainer.innerHTML = warnings.map(w => `
      <div class="p-4 rounded-2xl border flex items-center space-x-3 ${
        w.type === 'danger' 
          ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300' 
          : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300'
      }">
        <i data-lucide="${w.type === 'danger' ? 'alert-octagon' : 'alert-triangle'}" class="w-5 h-5 flex-shrink-0"></i>
        <div class="flex-1 text-xs">
          <span class="font-bold block sm:inline">${w.title}:</span>
          <span> ${w.message}</span>
        </div>
      </div>
    `).join('');
  }

  if (window.lucide) lucide.createIcons();
}

function openBudgetModal(categoryName = 'Overall') {
  const modal = document.getElementById('modal-budget');
  const catSelect = document.getElementById('budget-input-category');
  
  // Populate categories in modal
  const cats = ['Overall', ...AppState.categories.filter(c => c.type === 'expense').map(c => c.name)];
  catSelect.innerHTML = cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

  catSelect.value = categoryName;
  const existing = AppState.budgets.find(b => b.category.toLowerCase() === categoryName.toLowerCase());
  document.getElementById('budget-input-amount').value = existing ? existing.amount : 10000;

  modal.classList.remove('hidden');
}

function closeBudgetModal() {
  document.getElementById('modal-budget').classList.add('hidden');
}

async function handleBudgetSubmit(e) {
  e.preventDefault();
  const category = document.getElementById('budget-input-category').value;
  const amount = parseFloat(document.getElementById('budget-input-amount').value);

  if (isNaN(amount) || amount <= 0) {
    showToast('Please enter a valid budget amount', 'danger');
    return;
  }

  const budgetData = {
    category,
    amount,
    month: getCurrentMonthISO()
  };

  if (AppState.backendConnected) {
    try {
      await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(budgetData)
      });
    } catch (err) {
      console.error(err);
    }
  }

  const idx = AppState.budgets.findIndex(b => b.category.toLowerCase() === category.toLowerCase());
  if (idx !== -1) {
    AppState.budgets[idx].amount = amount;
  } else {
    AppState.budgets.push({ ...budgetData, id: `b-${category.toLowerCase().replace(' ', '-')}` });
  }

  saveToLocalStorage();
  closeBudgetModal();
  showToast(`Budget for ${category} updated!`);
  refreshApp();
}

// ============================================================================
// SAVINGS GOALS
// ============================================================================

function renderGoalsView() {
  const grid = document.getElementById('savings-goals-grid');
  if (!grid) return;

  if (AppState.goals.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center card-glass rounded-3xl">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-purple-100 dark:bg-brand-900/40 text-brand-600 flex items-center justify-center mb-4">
          <i data-lucide="target" class="w-8 h-8"></i>
        </div>
        <h4 class="text-lg font-bold text-slate-800 dark:text-white">No Savings Goals Set</h4>
        <p class="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">Set your financial milestones (e.g. emergency fund, laptop, travel) and track progress.</p>
        <button onclick="openGoalModal()" class="px-4 py-2 rounded-xl text-sm font-bold bg-brand-600 text-white">Create Goal</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = AppState.goals.map(g => {
    const target = Number(g.target_amount) || 1;
    const current = Number(g.current_amount) || 0;
    const pct = Math.min(100, Math.round((current / target) * 100));
    const isCompleted = current >= target;

    // Days remaining
    let daysRemainingText = 'No date set';
    if (g.target_date) {
      const diff = Math.ceil((new Date(g.target_date) - new Date()) / (1000 * 60 * 60 * 24));
      daysRemainingText = diff > 0 ? `${diff} days left` : diff === 0 ? 'Due Today' : 'Target date passed';
    }

    return `
      <div class="card-glass p-6 rounded-3xl flex flex-col justify-between space-y-4 relative overflow-hidden">
        ${isCompleted ? '<div class="absolute -right-12 top-6 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider py-1 px-12 rotate-45 shadow-sm">Completed!</div>' : ''}
        
        <div>
          <div class="flex items-center space-x-3 mb-3">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold shadow-md" style="background-color: ${g.color || '#8B5CF6'}">
              <i data-lucide="${g.icon || 'target'}" class="w-6 h-6"></i>
            </div>
            <div>
              <h4 class="font-bold text-slate-900 dark:text-white text-base">${escapeHtml(g.title)}</h4>
              <p class="text-xs text-slate-400">${daysRemainingText}</p>
            </div>
          </div>

          <div class="space-y-1.5 mt-4">
            <div class="flex justify-between items-baseline text-xs">
              <span class="text-slate-400">Progress</span>
              <span class="font-bold font-mono text-brand-700 dark:text-brand-300">${pct}%</span>
            </div>
            
            <div class="w-full bg-purple-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
              <div class="h-3 rounded-full transition-all duration-700 ${isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-brand-600 to-lavender-500'}" style="width: ${pct}%"></div>
            </div>

            <div class="flex justify-between text-xs pt-1">
              <span class="font-mono font-bold text-slate-800 dark:text-white">${formatINR(current)}</span>
              <span class="font-mono text-slate-400">Target: ${formatINR(target)}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-3 border-t border-purple-50 dark:border-slate-800">
          <button onclick="openDepositModal('${g.id}')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-brand-50 hover:bg-brand-100 dark:bg-brand-950 dark:hover:bg-brand-900 text-brand-700 dark:text-brand-300 flex items-center space-x-1 transition-all">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Add Money</span>
          </button>

          <div class="flex items-center space-x-1">
            <button onclick="editGoal('${g.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-brand-600" title="Edit">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteGoal('${g.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600" title="Delete">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function openGoalModal(goalId = null) {
  const modal = document.getElementById('modal-goal');
  const form = document.getElementById('form-goal');
  form.reset();

  if (goalId) {
    const goal = AppState.goals.find(g => g.id === goalId);
    if (goal) {
      document.getElementById('goal-input-id').value = goal.id;
      document.getElementById('goal-input-title').value = goal.title;
      document.getElementById('goal-input-target').value = goal.target_amount;
      document.getElementById('goal-input-current').value = goal.current_amount;
      document.getElementById('goal-input-date').value = goal.target_date;
    }
  } else {
    document.getElementById('goal-input-id').value = '';
    const nextYear = new Date();
    nextYear.setMonth(nextYear.getMonth() + 6);
    document.getElementById('goal-input-date').value = nextYear.toISOString().substring(0, 10);
  }

  modal.classList.remove('hidden');
}

function closeGoalModal() {
  document.getElementById('modal-goal').classList.add('hidden');
}

async function handleGoalSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('goal-input-id').value;
  const title = document.getElementById('goal-input-title').value.trim();
  const target_amount = parseFloat(document.getElementById('goal-input-target').value);
  const current_amount = parseFloat(document.getElementById('goal-input-current').value) || 0;
  const target_date = document.getElementById('goal-input-date').value;

  if (!title || isNaN(target_amount) || target_amount <= 0) {
    showToast('Please enter valid goal details', 'danger');
    return;
  }

  const goalData = {
    title,
    target_amount,
    current_amount,
    target_date,
    icon: 'target',
    color: '#8B5CF6'
  };

  if (AppState.backendConnected) {
    try {
      if (id) {
        await fetch(`/api/goals/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(goalData)
        });
      } else {
        await fetch('/api/goals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(goalData)
        });
      }
    } catch (e) {
      console.error(e);
    }
  }

  if (id) {
    const idx = AppState.goals.findIndex(g => g.id === id);
    if (idx !== -1) AppState.goals[idx] = { ...AppState.goals[idx], ...goalData };
  } else {
    AppState.goals.unshift({ ...goalData, id: `g-${Date.now()}` });
  }

  saveToLocalStorage();
  closeGoalModal();
  showToast('Savings Goal Saved!');
  refreshApp();
}

function openDepositModal(goalId) {
  const goal = AppState.goals.find(g => g.id === goalId);
  if (!goal) return;

  document.getElementById('deposit-goal-id').value = goal.id;
  document.getElementById('deposit-goal-title').innerText = goal.title;
  document.getElementById('deposit-input-amount').value = '';
  document.getElementById('modal-deposit').classList.remove('hidden');
}

function closeDepositModal() {
  document.getElementById('modal-deposit').classList.add('hidden');
}

async function handleDepositSubmit(e) {
  e.preventDefault();
  const goalId = document.getElementById('deposit-goal-id').value;
  const amount = parseFloat(document.getElementById('deposit-input-amount').value);
  const recordTx = document.getElementById('deposit-record-tx').checked;

  if (isNaN(amount) || amount <= 0) {
    showToast('Please enter a valid deposit amount', 'danger');
    return;
  }

  const goal = AppState.goals.find(g => g.id === goalId);
  if (!goal) return;

  goal.current_amount = Number(goal.current_amount || 0) + amount;

  if (AppState.backendConnected) {
    try {
      await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deposit: amount })
      });
    } catch (err) {
      console.error(err);
    }
  }

  // Optionally record as expense transaction
  if (recordTx) {
    const tx = {
      id: `tx-${Date.now()}`,
      title: `Deposit to Goal: ${goal.title}`,
      amount: amount,
      type: 'expense',
      category: 'Other',
      date: getTodayISO(),
      payment_method: 'UPI',
      notes: `Savings goal contribution`,
      created_at: new Date().toISOString()
    };
    AppState.transactions.unshift(tx);
    if (AppState.backendConnected) {
      try {
        await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tx)
        });
      } catch (e) {}
    }
  }

  saveToLocalStorage();
  closeDepositModal();

  // Trigger celebration if goal reached
  if (goal.current_amount >= goal.target_amount) {
    if (window.confetti) {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }
    showToast(`🎉 Congratulations! You reached your goal "${goal.title}"!`);
  } else {
    showToast(`Added ${formatINR(amount)} towards ${goal.title}!`);
  }

  refreshApp();
}

function editGoal(id) {
  openGoalModal(id);
}

async function deleteGoal(id) {
  if (!confirm('Are you sure you want to delete this savings goal?')) return;
  if (AppState.backendConnected) {
    try { await fetch(`/api/goals/${id}`, { method: 'DELETE' }); } catch (e) {}
  }
  AppState.goals = AppState.goals.filter(g => g.id !== id);
  saveToLocalStorage();
  showToast('Savings goal deleted');
  refreshApp();
}

// ============================================================================
// ANALYTICS & REPORTS
// ============================================================================

function renderAnalyticsView() {
  const currentMonth = getCurrentMonthISO();
  const currentMonthExpenses = AppState.transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));
  
  let totalSpent = 0;
  let largestExpenseTitle = 'None';
  let largestExpenseAmount = 0;
  const catSpending = {};
  const catTxCount = {};

  currentMonthExpenses.forEach(t => {
    const amt = Number(t.amount) || 0;
    totalSpent += amt;
    catSpending[t.category] = (catSpending[t.category] || 0) + amt;
    catTxCount[t.category] = (catTxCount[t.category] || 0) + 1;

    if (amt > largestExpenseAmount) {
      largestExpenseAmount = amt;
      largestExpenseTitle = t.title;
    }
  });

  // Highest category
  let highestCat = 'None';
  let highestCatAmt = 0;
  for (const [cat, amt] of Object.entries(catSpending)) {
    if (amt > highestCatAmt) {
      highestCatAmt = amt;
      highestCat = cat;
    }
  }

  const daysSoFar = Math.max(1, new Date().getDate());
  const dailyBurn = Math.round(totalSpent / daysSoFar);

  let totalIncome = 0;
  AppState.transactions.filter(t => t.type === 'income' && t.date.startsWith(currentMonth)).forEach(t => totalIncome += Number(t.amount));
  const savingsRate = totalIncome > 0 ? Math.round((Math.max(0, totalIncome - totalSpent) / totalIncome) * 100) : 0;

  document.getElementById('analytics-highest-cat').innerText = highestCat;
  document.getElementById('analytics-highest-amount').innerText = formatINR(highestCatAmt);
  document.getElementById('analytics-daily-burn').innerText = formatINR(dailyBurn);
  document.getElementById('analytics-savings-rate-val').innerText = `${savingsRate}%`;
  document.getElementById('analytics-largest-expense-title').innerText = largestExpenseTitle;
  document.getElementById('analytics-largest-expense-val').innerText = formatINR(largestExpenseAmount);

  // Category breakdown table
  const tbody = document.getElementById('analytics-category-table');
  if (tbody) {
    const sortedCats = Object.entries(catSpending).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">No expense records found.</td></tr>`;
    } else {
      tbody.innerHTML = sortedCats.map(([cat, amt]) => {
        const count = catTxCount[cat] || 1;
        const avg = Math.round(amt / count);
        const share = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0;
        return `
          <tr class="hover:bg-purple-50/40 dark:hover:bg-slate-800/40">
            <td class="py-3 px-3 font-bold text-slate-800 dark:text-white">${escapeHtml(cat)}</td>
            <td class="py-3 px-3 font-mono font-bold text-rose-600 dark:text-rose-400">${formatINR(amt)}</td>
            <td class="py-3 px-3">
              <div class="flex items-center space-x-2">
                <span class="font-mono text-xs">${share}%</span>
                <div class="w-20 bg-purple-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div class="bg-brand-600 h-2 rounded-full" style="width: ${share}%"></div>
                </div>
              </div>
            </td>
            <td class="py-3 px-3 font-mono text-slate-500">${count} transactions</td>
            <td class="py-3 px-3 font-mono text-slate-600 dark:text-slate-300">${formatINR(avg)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  renderAnalyticsCharts();
}

function renderAnalyticsCharts() {
  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const textColor = isDark ? '#94A3B8' : '#64748B';

  // 1. Day of Week Distribution
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayTotals = [0, 0, 0, 0, 0, 0, 0];

  AppState.transactions.filter(t => t.type === 'expense').forEach(t => {
    try {
      const d = new Date(t.date);
      const dayIdx = d.getDay();
      if (!isNaN(dayIdx)) {
        dayTotals[dayIdx] += Number(t.amount);
      }
    } catch (e) {}
  });

  const ctxDay = document.getElementById('chart-analytics-day-of-week');
  if (ctxDay) {
    if (AppState.charts.analyticsDayOfWeek) AppState.charts.analyticsDayOfWeek.destroy();
    AppState.charts.analyticsDayOfWeek = new Chart(ctxDay, {
      type: 'bar',
      data: {
        labels: daysOfWeek.map(d => d.substring(0, 3)),
        datasets: [{
          label: 'Spending',
          data: dayTotals,
          backgroundColor: '#8B5CF6',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` Spent: ${formatINR(ctx.raw)}`
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11, family: 'Plus Jakarta Sans' } } },
          y: { 
            grid: { color: gridColor }, 
            ticks: { 
              color: textColor,
              callback: (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`
            } 
          }
        }
      }
    });
  }

  // 2. Savings Growth Chart
  const ctxGrowth = document.getElementById('chart-analytics-savings-growth');
  if (ctxGrowth) {
    if (AppState.charts.analyticsSavingsGrowth) AppState.charts.analyticsSavingsGrowth.destroy();

    // Sort transactions by date asc
    const sorted = [...AppState.transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    let netSavings = 0;
    const growthLabels = [];
    const growthValues = [];

    sorted.forEach(t => {
      if (t.type === 'income') netSavings += Number(t.amount);
      else netSavings -= Number(t.amount);

      growthLabels.push(formatDateDisplay(t.date));
      growthValues.push(netSavings);
    });

    // Sample down to at most 15 points
    const step = Math.max(1, Math.floor(growthLabels.length / 12));
    const sampledLabels = [];
    const sampledValues = [];
    for (let i = 0; i < growthLabels.length; i += step) {
      sampledLabels.push(growthLabels[i]);
      sampledValues.push(growthValues[i]);
    }

    AppState.charts.analyticsSavingsGrowth = new Chart(ctxGrowth, {
      type: 'line',
      data: {
        labels: sampledLabels,
        datasets: [{
          label: 'Cumulative Net Savings (₹)',
          data: sampledValues,
          borderColor: '#10B981',
          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.08)',
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#10B981'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` Net Savings: ${formatINR(ctx.raw)}`
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, font: { size: 10, family: 'Plus Jakarta Sans' } } },
          y: { 
            grid: { color: gridColor }, 
            ticks: { 
              color: textColor,
              callback: (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`
            } 
          }
        }
      }
    });
  }
}

// Download or Print Financial Report
function downloadReportPDF() {
  window.print();
}

// ============================================================================
// CALENDAR VIEW
// ============================================================================

function changeCalendarMonth(delta) {
  const d = AppState.calendarDate;
  d.setMonth(d.getMonth() + delta);
  AppState.calendarDate = new Date(d);
  renderCalendar();
}

function renderCalendar() {
  const grid = document.getElementById('calendar-days-grid');
  const label = document.getElementById('calendar-month-year-label');
  if (!grid || !label) return;

  const monthDate = AppState.calendarDate;
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  label.innerText = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Aggregate income and expense by day
  const dailyTotals = {};
  AppState.transactions.forEach(t => {
    try {
      const parts = t.date.split('-');
      if (Number(parts[0]) === year && Number(parts[1]) === (month + 1)) {
        const dayNum = Number(parts[2]);
        if (!dailyTotals[dayNum]) dailyTotals[dayNum] = { income: 0, expense: 0, count: 0 };
        if (t.type === 'income') dailyTotals[dayNum].income += Number(t.amount);
        else dailyTotals[dayNum].expense += Number(t.amount);
        dailyTotals[dayNum].count++;
      }
    } catch (e) {}
  });

  const cells = [];
  // Empty slots before month start
  for (let i = 0; i < firstDay; i++) {
    cells.push(`<div class="h-20 sm:h-24 p-1 rounded-2xl bg-purple-50/20 dark:bg-slate-800/20 opacity-40"></div>`);
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = isCurrentMonth && today.getDate() === day;
    const totals = dailyTotals[day];
    const hasData = totals && totals.count > 0;
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    cells.push(`
      <div onclick="selectCalendarDate('${dayStr}')" class="h-20 sm:h-24 p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
        isToday 
          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 shadow-sm' 
          : 'border-purple-50 dark:border-slate-800/80 hover:border-purple-300 dark:hover:border-slate-700 bg-white/50 dark:bg-darkbg-700/50'
      }">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold ${isToday ? 'w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center font-mono' : 'text-slate-700 dark:text-slate-300 font-mono'}">${day}</span>
          ${hasData ? `<span class="text-[10px] font-mono text-slate-400">${totals.count} tx</span>` : ''}
        </div>

        <div class="space-y-0.5 text-[10px] font-mono truncate">
          ${totals && totals.income > 0 ? `<div class="text-emerald-600 font-bold truncate">+₹${Math.round(totals.income)}</div>` : ''}
          ${totals && totals.expense > 0 ? `<div class="text-rose-600 font-bold truncate">-₹${Math.round(totals.expense)}</div>` : ''}
        </div>
      </div>
    `);
  }

  grid.innerHTML = cells.join('');
}

function selectCalendarDate(dateStr) {
  AppState.selectedCalendarDay = dateStr;
  const drawer = document.getElementById('calendar-day-details');
  const title = document.getElementById('calendar-selected-date-title');
  const summary = document.getElementById('calendar-selected-date-summary');
  const list = document.getElementById('calendar-selected-day-tx-list');
  const addBtn = document.getElementById('calendar-add-tx-btn');

  if (!drawer) return;

  const dayTx = AppState.transactions.filter(t => t.date === dateStr);
  let inc = 0;
  let exp = 0;
  dayTx.forEach(t => {
    if (t.type === 'income') inc += Number(t.amount);
    else exp += Number(t.amount);
  });

  title.innerText = `Transactions on ${formatDateDisplay(dateStr)}`;
  summary.innerText = `${dayTx.length} records (+${formatINR(inc)} / -${formatINR(exp)})`;

  if (addBtn) {
    addBtn.onclick = () => {
      openTransactionModal();
      document.getElementById('tx-input-date').value = dateStr;
    };
  }

  if (dayTx.length === 0) {
    list.innerHTML = `<p class="text-xs text-slate-400 py-4 text-center">No transactions recorded on this date.</p>`;
  } else {
    list.innerHTML = dayTx.map(t => {
      const isIncome = t.type === 'income';
      return `
        <div class="flex items-center justify-between p-3 rounded-xl bg-purple-50/50 dark:bg-darkbg-700/60 border border-purple-100 dark:border-slate-700">
          <div>
            <span class="text-sm font-bold text-slate-800 dark:text-white">${escapeHtml(t.title)}</span>
            <span class="text-xs text-slate-400 block">${escapeHtml(t.category)} • ${escapeHtml(t.payment_method)}</span>
          </div>
          <div class="text-right">
            <span class="font-mono font-bold text-sm ${isIncome ? 'text-emerald-600' : 'text-rose-600'}">
              ${isIncome ? '+' : '-'}${formatINR(t.amount)}
            </span>
          </div>
        </div>
      `;
    }).join('');
  }

  drawer.classList.remove('hidden');
}

// ============================================================================
// RECURRING TRANSACTIONS VIEW
// ============================================================================

function renderRecurringView() {
  const container = document.getElementById('recurring-list');
  if (!container) return;

  if (AppState.recurring.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center card-glass rounded-3xl">
        <h4 class="text-lg font-bold text-slate-800 dark:text-white">No Recurring Bills Configured</h4>
        <p class="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">Add your recurring subscriptions, house rent, or monthly salary credits.</p>
        <button onclick="openRecurringModal()" class="px-4 py-2 rounded-xl text-sm font-bold bg-brand-600 text-white">Add Recurring</button>
      </div>
    `;
    return;
  }

  container.innerHTML = AppState.recurring.map(r => {
    const isIncome = r.type === 'income';
    return `
      <div class="card-glass p-5 rounded-2xl flex flex-col justify-between space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-bold text-slate-800 dark:text-white text-base">${escapeHtml(r.title)}</h4>
            <span class="text-xs text-slate-400">${r.frequency} • ${escapeHtml(r.category)}</span>
          </div>
          <span class="font-mono font-bold text-lg ${isIncome ? 'text-emerald-600' : 'text-rose-600'}">
            ${isIncome ? '+' : '-'}${formatINR(r.amount)}
          </span>
        </div>

        <div class="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-purple-50 dark:border-slate-800">
          <span>Next: <strong class="font-mono text-slate-800 dark:text-slate-200">${formatDateDisplay(r.next_date)}</strong></span>
          
          <div class="flex items-center space-x-2">
            <button onclick="executeRecurring('${r.id}')" class="px-3 py-1 rounded-xl text-xs font-bold bg-purple-100 hover:bg-purple-200 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              Process Now
            </button>
            <button onclick="deleteRecurring('${r.id}')" class="p-1 rounded text-slate-400 hover:text-rose-600">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function openRecurringModal() {
  document.getElementById('modal-recurring').classList.remove('hidden');
  document.getElementById('rec-input-date').value = getTodayISO();
}

function closeRecurringModal() {
  document.getElementById('modal-recurring').classList.add('hidden');
}

async function handleRecurringSubmit(e) {
  e.preventDefault();
  const title = document.getElementById('rec-input-title').value.trim();
  const amount = parseFloat(document.getElementById('rec-input-amount').value);
  const frequency = document.getElementById('rec-input-freq').value;
  const type = document.getElementById('rec-input-type').value;
  const next_date = document.getElementById('rec-input-date').value;

  if (!title || isNaN(amount) || amount <= 0) {
    showToast('Please fill all fields', 'danger');
    return;
  }

  const recData = {
    id: `r-${Date.now()}`,
    title,
    amount,
    frequency,
    type,
    category: type === 'income' ? 'Salary' : 'Bills',
    next_date,
    payment_method: 'Bank Transfer',
    notes: 'Recurring auto-schedule'
  };

  if (AppState.backendConnected) {
    try {
      await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recData)
      });
    } catch (e) {}
  }

  AppState.recurring.unshift(recData);
  saveToLocalStorage();
  closeRecurringModal();
  showToast('Recurring Rule Saved!');
  refreshApp();
}

async function executeRecurring(id) {
  const r = AppState.recurring.find(item => item.id === id);
  if (!r) return;

  const newTx = {
    id: `tx-${Date.now()}`,
    title: r.title,
    amount: r.amount,
    type: r.type,
    category: r.category,
    date: getTodayISO(),
    payment_method: r.payment_method || 'Bank Transfer',
    notes: `Recurring ${r.frequency} rule processed`,
    created_at: new Date().toISOString()
  };

  if (AppState.backendConnected) {
    try {
      await fetch(`/api/recurring/${id}/execute`, { method: 'POST' });
    } catch (e) {}
  }

  AppState.transactions.unshift(newTx);
  saveToLocalStorage();
  showToast(`Processed recurring transaction: "${r.title}"!`);
  refreshApp();
}

async function deleteRecurring(id) {
  if (!confirm('Delete this recurring rule?')) return;
  if (AppState.backendConnected) {
    try { await fetch(`/api/recurring/${id}`, { method: 'DELETE' }); } catch (e) {}
  }
  AppState.recurring = AppState.recurring.filter(r => r.id !== id);
  saveToLocalStorage();
  showToast('Recurring rule removed');
  refreshApp();
}

// ============================================================================
// SETTINGS & CUSTOM CATEGORIES
// ============================================================================

function renderSettingsView() {
  const container = document.getElementById('settings-categories-list');
  if (!container) return;

  container.innerHTML = AppState.categories.map(c => `
    <div class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-50 dark:bg-darkbg-700 border border-purple-100 dark:border-slate-700">
      <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${c.color || '#8B5CF6'}"></span>
      <span>${escapeHtml(c.name)} (${c.type})</span>
      ${!c.is_default ? `
        <button onclick="deleteCategory('${c.id}')" class="text-slate-400 hover:text-rose-500 ml-1">
          <i data-lucide="x" class="w-3 h-3"></i>
        </button>
      ` : ''}
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

function populateCategorySelects() {
  const filterCat = document.getElementById('tx-filter-category');
  if (!filterCat) return;

  const currentVal = filterCat.value;
  const catNames = [...new Set(AppState.categories.map(c => c.name))];
  filterCat.innerHTML = '<option value="all">All Categories</option>' + catNames.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if (currentVal && catNames.includes(currentVal)) filterCat.value = currentVal;
}

function openCategoryModal() {
  document.getElementById('modal-category').classList.remove('hidden');
}

function closeCategoryModal() {
  document.getElementById('modal-category').classList.add('hidden');
}

async function handleCategorySubmit(e) {
  e.preventDefault();
  const name = document.getElementById('cat-input-name').value.trim();
  const type = document.getElementById('cat-input-type').value;

  if (!name) return;

  const newCat = {
    id: `cat-${Date.now()}`,
    name,
    type,
    icon: 'tag',
    color: '#8B5CF6',
    is_default: 0
  };

  if (AppState.backendConnected) {
    try {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCat)
      });
    } catch (e) {}
  }

  AppState.categories.push(newCat);
  saveToLocalStorage();
  closeCategoryModal();
  showToast(`Category "${name}" created!`);
  refreshApp();
}

async function deleteCategory(id) {
  if (AppState.backendConnected) {
    try { await fetch(`/api/categories/${id}`, { method: 'DELETE' }); } catch (e) {}
  }
  AppState.categories = AppState.categories.filter(c => c.id !== id);
  saveToLocalStorage();
  showToast('Category deleted');
  refreshApp();
}

// ============================================================================
// DATA RESET & DEMO RESTORATION
// ============================================================================

function openClearDataModal() {
  document.getElementById('modal-confirm-reset').classList.remove('hidden');
}

function closeConfirmResetModal() {
  document.getElementById('modal-confirm-reset').classList.add('hidden');
}

async function executeClearAllData() {
  if (AppState.backendConnected) {
    try {
      await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'empty' })
      });
    } catch (e) {}
  }

  AppState.transactions = [];
  AppState.budgets = [];
  AppState.goals = [];
  AppState.recurring = [];
  saveToLocalStorage();
  closeConfirmResetModal();
  showToast('All financial records cleared');
  refreshApp();
}

async function restoreSampleData() {
  if (AppState.backendConnected) {
    try {
      await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'sample' })
      });
      await initAppData();
      showToast('Sample Demo Data Restored in SQLite!');
      return;
    } catch (e) {}
  }

  AppState.transactions = [...SAMPLE_DATA.transactions];
  AppState.budgets = [...SAMPLE_DATA.budgets];
  AppState.goals = [...SAMPLE_DATA.goals];
  AppState.categories = [...DEFAULT_CATEGORIES];
  AppState.recurring = [...SAMPLE_DATA.recurring];
  saveToLocalStorage();
  showToast('Sample Demo Data Restored!');
  refreshApp();
}

// ============================================================================
// NOTIFICATIONS & REMINDERS
// ============================================================================

function generateNotifications() {
  const notifs = [];
  const currentMonth = getCurrentMonthISO();

  // 1. Budget notifications
  const currentMonthExpenses = AppState.transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));
  const catSums = {};
  let totalSpent = 0;
  currentMonthExpenses.forEach(t => {
    catSums[t.category] = (catSums[t.category] || 0) + Number(t.amount);
    totalSpent += Number(t.amount);
  });

  const overallObj = AppState.budgets.find(b => b.category.toLowerCase() === 'overall');
  if (overallObj && overallObj.amount > 0) {
    const pct = Math.round((totalSpent / overallObj.amount) * 100);
    if (pct >= 100) {
      notifs.push({
        id: 'n-overall-over',
        title: 'Monthly Budget Limit Exceeded!',
        desc: `You spent ${formatINR(totalSpent)} (${pct}% of ${formatINR(overallObj.amount)}).`,
        type: 'danger'
      });
    } else if (pct >= 85) {
      notifs.push({
        id: 'n-overall-near',
        title: 'Budget Alert (85%+ Used)',
        desc: `Approaching your monthly limit: ${formatINR(overallObj.amount - totalSpent)} left.`,
        type: 'warning'
      });
    }
  }

  // 2. Category budget notifications
  AppState.budgets.filter(b => b.category.toLowerCase() !== 'overall').forEach(b => {
    const spent = catSums[b.category] || 0;
    if (b.amount > 0 && spent >= b.amount) {
      notifs.push({
        id: `n-${b.category}-over`,
        title: `${b.category} Budget Exceeded`,
        desc: `Spent ${formatINR(spent)} vs limit ${formatINR(b.amount)}.`,
        type: 'danger'
      });
    }
  });

  // 3. Upcoming recurring bills
  const today = new Date();
  AppState.recurring.filter(r => r.type === 'expense').forEach(r => {
    try {
      const diffDays = Math.ceil((new Date(r.next_date) - today) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 5) {
        notifs.push({
          id: `n-rec-${r.id}`,
          title: `Upcoming Bill: ${r.title}`,
          desc: `${formatINR(r.amount)} due in ${diffDays === 0 ? 'Today' : diffDays + ' days'} (${formatDateDisplay(r.next_date)}).`,
          type: 'info'
        });
      }
    } catch (e) {}
  });

  AppState.notifications = notifs;

  // Render badge
  const badge = document.getElementById('notif-badge');
  const countEl = document.getElementById('notif-count');
  const listEl = document.getElementById('notif-list');

  if (notifs.length > 0) {
    if (badge) badge.classList.remove('hidden');
    if (countEl) countEl.innerText = `${notifs.length} new`;
  } else {
    if (badge) badge.classList.add('hidden');
    if (countEl) countEl.innerText = '0 new';
  }

  if (listEl) {
    if (notifs.length === 0) {
      listEl.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">All caught up! No active alerts.</div>`;
    } else {
      listEl.innerHTML = notifs.map(n => `
        <div class="px-4 py-3 hover:bg-purple-50/50 dark:hover:bg-slate-700/40 transition-colors">
          <div class="flex items-center space-x-2">
            <span class="w-2 h-2 rounded-full ${n.type === 'danger' ? 'bg-rose-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-brand-500'}"></span>
            <span class="text-xs font-bold text-slate-800 dark:text-white">${n.title}</span>
          </div>
          <p class="text-[11px] text-slate-500 pl-4 mt-0.5">${n.desc}</p>
        </div>
      `).join('');
    }
  }
}

function toggleNotifications() {
  const dd = document.getElementById('notif-dropdown');
  if (dd) dd.classList.toggle('hidden');
}

function dismissAllNotifications() {
  AppState.notifications = [];
  document.getElementById('notif-badge')?.classList.add('hidden');
  document.getElementById('notif-dropdown')?.classList.add('hidden');
  showToast('Notifications marked as viewed');
}

// Close notification dropdown when clicking outside
window.addEventListener('click', (e) => {
  const dd = document.getElementById('notif-dropdown');
  const bell = e.target.closest('button[onclick="toggleNotifications()"]');
  if (dd && !dd.contains(e.target) && !bell) {
    dd.classList.add('hidden');
  }
});

// Helper: Escape HTML string
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ============================================================================
// APPLICATION ENTRY POINT
// ============================================================================

window.addEventListener('DOMContentLoaded', () => {
  applyInitialTheme();
  initAppData();
});
