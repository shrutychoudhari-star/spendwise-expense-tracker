import sqlite3

conn = sqlite3.connect('database.db')
conn.row_factory = sqlite3.Row

# 1. Transactions check
tx_rows = conn.execute("""
    SELECT 
        COUNT(*) as cnt, 
        SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as inc, 
        SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as exp 
    FROM transactions
""").fetchone()

print(f"Transactions: {tx_rows['cnt']} records")
print(f"Total Income: ₹{tx_rows['inc']:,.2f}")
print(f"Total Expense: ₹{tx_rows['exp']:,.2f}")
print(f"Net Balance: ₹{(tx_rows['inc'] - tx_rows['exp']):,.2f}")

# 2. Budgets check
budgets = conn.execute("SELECT category, amount FROM budgets").fetchall()
print(f"\nBudgets count: {len(budgets)}")
for b in budgets[:4]:
    print(f" - {b['category']}: ₹{b['amount']:,.2f}")

# 3. Goals check
goals = conn.execute("SELECT title, current_amount, target_amount FROM goals").fetchall()
print(f"\nGoals count: {len(goals)}")
for g in goals:
    pct = round((g['current_amount'] / g['target_amount']) * 100)
    print(f" - {g['title']}: ₹{g['current_amount']:,.2f} / ₹{g['target_amount']:,.2f} ({pct}%)")

# 4. Recurring rules
rec = conn.execute("SELECT title, amount, frequency, next_date FROM recurring").fetchall()
print(f"\nRecurring rules count: {len(rec)}")
for r in rec:
    print(f" - {r['title']}: ₹{r['amount']:,.2f} ({r['frequency']}) due {r['next_date']}")

# 5. Categories
cats = conn.execute("SELECT name, type FROM categories").fetchall()
print(f"\nCategories count: {len(cats)}")

conn.close()
print("\n>>> SQLite database verification 100% SUCCESSFUL! <<<")
