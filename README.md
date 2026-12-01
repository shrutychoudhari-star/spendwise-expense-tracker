# SpendWise - Personal Expense Tracker & Finance Manager

A modern, responsive, and full-featured **Personal Expense Tracker Web Application** designed to manage daily income, expenses, monthly budgets, and long-term savings goals in Indian Rupees (₹).

---

## 🌟 Key Features

### 1. Modern Premium UI/UX Design
- **Color Palette**: Clean combination of royal purple (`#7C3AED`), soft lavender (`#EDE9FE`, `#F5F3FF`), pure white, and dark slate.
- **Dark Mode & Light Mode**: Instant toggle with local persistence.
- **Sidebar Navigation**: Quick navigation between Dashboard, Transactions, Budgets, Analytics, Savings Goals, Calendar, Recurring Bills, and Settings.
- **Responsive Layout**: Designed for mobile, tablet, and desktop screens with collapsible sidebar and mobile drawer.
- **Interactive Visuals**: Glassmorphism cards, Lucide icons, smooth transitions, and celebratory confetti animations.

### 2. Dashboard Overview
- **5 Summary Cards**: Total Balance, Total Income, Total Expenses, Total Savings (with savings rate %), and Monthly Budget Remaining.
- **Interactive Charts**:
  - **Income vs Expense**: Monthly comparison bar chart.
  - **Category Breakdown**: Doughnut chart showing spending distribution.
  - **Monthly Spending Trend**: Smooth line chart tracking spending velocity.
- **Recent Transactions List**: Quick view of latest records with category badges, amounts, and actions.
- **Monthly Financial Health Snapshot**: Highlights top spending category, daily average spend, and savings target progress.

### 3. Comprehensive Transaction Management
- **Full CRUD Support**: Add, view, edit, and delete transactions.
- **Rich Data Fields**:
  - Title / Description
  - Amount in Indian Rupees (**₹ INR**)
  - Type (**Income** or **Expense**)
  - Category (Food, Shopping, Travel, Education, Bills, Rent, Entertainment, Healthcare, Salary, Freelancing, Investments, Other, + custom categories)
  - Date (input and formatted display in **DD-MM-YYYY**)
  - Payment Method (**Cash**, **UPI**, **Bank Transfer**, **Card**)
  - Optional Notes & Invoice Details
- **Filtering & Search**:
  - Instant text search across titles, notes, categories, and payment methods.
  - Filter by type (Income vs Expense).
  - Filter by category and payment method.
  - Filter by time period (*This Month*, *Last Month*, *This Year*, or *Custom Date Range*).
- **Sorting**: By date (newest/oldest), amount (highest/lowest), or title (A-Z).
- **Export to CSV**: Download complete or filtered transactions as Excel-compatible `.csv` with UTF-8 BOM.

### 4. Budget Management & Alerts
- Set overall monthly spending budget.
- Set category-wise monthly spending caps.
- Dynamic visual progress bars with intelligent color coding:
  - **Green**: Safe (< 75% used)
  - **Amber**: Warning (75% - 99% used)
  - **Red**: Exceeded (>= 100% used)
- Warning banners and notification badge alerts for approaching or exceeded budgets.

### 5. Financial Analytics & Reports
- **Spending by Day of Week**: Discover weekend vs. weekday spending habits.
- **Cumulative Savings Growth**: Visual track of accumulated wealth over time.
- **Category-wise Spending Table**: Proportional share (%) and average transaction size.
- **Key Financial Insights**: Highest spending category, average daily burn rate, and largest single expense.
- **Print / PDF Export**: Clean, print-styled monthly summary report.

### 6. Savings Goals & Milestones
- Create customized goals (e.g. *Emergency Fund*, *New Laptop*, *Goa Vacation*).
- Target amount, target completion date, and current savings tracking.
- Interactive progress bar and completion percentage.
- **Deposit Money Modal**: Add contributions directly towards goals with an option to auto-record as an expense transaction.
- **Confetti Celebration**: Visual confetti burst when any goal reaches 100%!

### 7. Interactive Calendar View
- Monthly grid view displaying daily financial activity.
- Visual income (+) and expense (-) badges for each day.
- Click any day to view all transactions for that specific date.
- Instant "+ Add for This Day" button for quick backdated entry.

### 8. Recurring Bills & Subscriptions
- Set recurring rules for rent, broadband, OTT subscriptions, or monthly salary.
- Frequencies: Monthly, Weekly, Yearly.
- Next due date tracking.
- **"Process Now" Action**: Instantly generate actual transactions from recurring rules.

### 9. Notifications & Reminders
- Top bar notification bell with active unread badge count.
- Alerts for:
  - Over-budget categories
  - Approaching budget limits (>= 85%)
  - Upcoming recurring bill payments due within 5 days

### 10. Data Persistence & Architecture
- **Dual-Mode Persistence**:
  - **SQLite Database**: Full REST API backend using Python's standard library with persistent `database.db`.
  - **Local Persistence Fallback**: If running without the backend or offline, seamlessly persists state in browser `localStorage`.
- **Pre-seeded Realistic Demo Data**: Includes 25+ realistic Indian transactions, sample budgets, goals, and recurring rules.
- **Reset Tools**:
  - *Restore Sample Demo Data*: Resets the database to realistic demo records.
  - *Clear All Data*: Two-step confirmed wipe for starting fresh.

---

## 🚀 How to Run the Application

### Option A: Quick Launch via Windows Batch File
Double-click `start.bat` in the project folder:
```cmd
start.bat
```
This automatically starts the Python REST API server and opens the app in your browser at `http://127.0.0.1:5000`.

### Option B: Manual Command Line
1. Open terminal/PowerShell in this directory:
   ```powershell
   cd "C:\Users\Shruti Yadav\.gemini\antigravity\scratch\expense-tracker"
   ```
2. Start the Python server:
   ```powershell
   python server.py
   ```
3. Open your browser and navigate to:
   ```
   http://127.0.0.1:5000
   ```

### Option C: Direct Browser Opening (Zero Server Required)
You can directly open `index.html` in Chrome, Edge, or Firefox. The application detects the standalone environment and seamlessly activates client-side persistent storage!

---

## 📁 Project Structure

```
expense-tracker/
├── server.py        # Python REST API server & SQLite database handler
├── database.db      # SQLite database file (auto-created & persistent)
├── index.html       # Single-Page Application layout & UI structure
├── app.js           # Core state management, CRUD, charts & interactivity
├── styles.css       # Purple & lavender design tokens, glassmorphism, print CSS
├── start.bat        # Windows one-click launcher
└── README.md        # Comprehensive documentation
```

---

## 🛠️ API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & timestamp |
| `GET` | `/api/data` | Fetch all transactions, budgets, goals, categories, and recurring |
| `GET` | `/api/transactions` | List all transactions |
| `POST` | `/api/transactions` | Create new transaction |
| `PUT` | `/api/transactions/:id` | Update transaction |
| `DELETE` | `/api/transactions/:id` | Delete transaction |
| `GET` | `/api/budgets` | List budgets |
| `POST` | `/api/budgets` | Set/update monthly budget |
| `GET` | `/api/goals` | List savings goals |
| `POST` | `/api/goals` | Create savings goal |
| `PUT` | `/api/goals/:id` | Update savings goal / deposit |
| `DELETE` | `/api/goals/:id` | Delete savings goal |
| `GET` | `/api/recurring` | List recurring items |
| `POST` | `/api/recurring` | Add recurring rule |
| `POST` | `/api/recurring/:id/execute` | Process recurring rule into transaction |
| `POST` | `/api/reset` | Restore demo data or clear all tables |
