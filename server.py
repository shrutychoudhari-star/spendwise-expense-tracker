"""
Personal Expense Tracker - Full Stack REST API & Web Server
Powered by Python & SQLite (Zero external dependencies)
"""

import http.server
import json
import os
import re
import sqlite3
import sys
import urllib.parse
from datetime import datetime, date

PORT = 5000
DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "database.db")
STATIC_DIR = os.path.dirname(os.path.abspath(__file__))


def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL UNIQUE,
        amount REAL NOT NULL,
        month TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS goals (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL NOT NULL DEFAULT 0,
        target_date TEXT NOT NULL,
        icon TEXT DEFAULT 'target',
        color TEXT DEFAULT '#8B5CF6',
        created_at TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'both')),
        icon TEXT DEFAULT 'tag',
        color TEXT DEFAULT '#8B5CF6',
        is_default INTEGER DEFAULT 0
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS recurring (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        frequency TEXT NOT NULL,
        next_date TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        notes TEXT,
        last_processed TEXT
    )
    """)

    conn.commit()

    # Check if empty, if so, populate sample demo data
    cursor.execute("SELECT COUNT(*) as count FROM transactions")
    tx_count = cursor.fetchone()["count"]
    if tx_count == 0:
        seed_sample_data(conn)

    conn.close()


def seed_sample_data(conn):
    cursor = conn.cursor()

    # Default categories
    default_categories = [
        ("cat-1", "Salary", "income", "briefcase", "#10B981", 1),
        ("cat-2", "Freelancing", "income", "laptop", "#06B6D4", 1),
        ("cat-3", "Investments", "income", "trending-up", "#3B82F6", 1),
        ("cat-4", "Food", "expense", "utensils", "#EF4444", 1),
        ("cat-5", "Shopping", "expense", "shopping-bag", "#EC4899", 1),
        ("cat-6", "Travel", "expense", "plane", "#F59E0B", 1),
        ("cat-7", "Bills", "expense", "file-text", "#8B5CF6", 1),
        ("cat-8", "Rent", "expense", "home", "#6366F1", 1),
        ("cat-9", "Entertainment", "expense", "film", "#A855F7", 1),
        ("cat-10", "Healthcare", "expense", "heart-pulse", "#14B8A6", 1),
        ("cat-11", "Education", "expense", "book-open", "#3B82F6", 1),
        ("cat-12", "Other", "expense", "tag", "#6B7280", 1),
    ]

    for cat in default_categories:
        cursor.execute("""
            INSERT OR IGNORE INTO categories (id, name, type, icon, color, is_default)
            VALUES (?, ?, ?, ?, ?, ?)
        """, cat)

    # Sample monthly budgets
    sample_budgets = [
        ("b-overall", "Overall", 65000.0, "2026-11"),
        ("b-food", "Food", 12000.0, "2026-11"),
        ("b-rent", "Rent", 22000.0, "2026-11"),
        ("b-bills", "Bills", 8000.0, "2026-11"),
        ("b-shopping", "Shopping", 7000.0, "2026-11"),
        ("b-travel", "Travel", 5000.0, "2026-11"),
        ("b-ent", "Entertainment", 4000.0, "2026-11"),
        ("b-health", "Healthcare", 4000.0, "2026-11"),
        ("b-other", "Other", 3000.0, "2026-11"),
    ]

    for b in sample_budgets:
        cursor.execute("""
            INSERT OR REPLACE INTO budgets (id, category, amount, month)
            VALUES (?, ?, ?, ?)
        """, b)

    # Sample savings goals
    sample_goals = [
        ("g-1", "Emergency Fund", 150000.0, 95000.0, "2027-03-31", "shield", "#8B5CF6", "2026-08-01"),
        ("g-2", "MacBook Pro M-Series", 130000.0, 85000.0, "2027-01-15", "laptop", "#EC4899", "2026-09-10"),
        ("g-3", "Goa Year-End Vacation", 40000.0, 36000.0, "2026-12-25", "palmtree", "#F59E0B", "2026-10-01"),
    ]

    for g in sample_goals:
        cursor.execute("""
            INSERT OR REPLACE INTO goals (id, title, target_amount, current_amount, target_date, icon, color, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, g)

    # Sample recurring items
    sample_recurring = [
        ("r-1", "House Rent", 22000.0, "expense", "Rent", "Monthly", "2026-12-01", "Bank Transfer", "Monthly flat rental", "2026-11-01"),
        ("r-2", "Monthly Salary", 95000.0, "income", "Salary", "Monthly", "2026-12-01", "Bank Transfer", "TechCorp monthly credit", "2026-11-01"),
        ("r-3", "WiFi & Fiber Broadband", 1199.0, "expense", "Bills", "Monthly", "2026-12-05", "UPI", "Airtel Xstream Fiber", "2026-11-05"),
        ("r-4", "Netflix & Spotify Subscriptions", 799.0, "expense", "Entertainment", "Monthly", "2026-12-10", "Card", "Family plan subscriptions", "2026-11-10"),
    ]

    for r in sample_recurring:
        cursor.execute("""
            INSERT OR REPLACE INTO recurring (id, title, amount, type, category, frequency, next_date, payment_method, notes, last_processed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, r)

    # Realistic sample transactions for current and previous months
    sample_txs = [
        # Current month (Nov 2026)
        ("tx-01", "Monthly Salary Credit", 95000.0, "income", "Salary", "2026-11-01", "Bank Transfer", "TechCorp salary for November", "2026-11-01 09:30:00"),
        ("tx-02", "Apartment Rent Payment", 22000.0, "expense", "Rent", "2026-11-01", "Bank Transfer", "Rent to landlord Mr. Sharma", "2026-11-01 10:15:00"),
        ("tx-03", "Grocery Shopping - Nature Basket", 3850.0, "expense", "Food", "2026-11-03", "Card", "Monthly kitchen groceries and staples", "2026-11-03 14:20:00"),
        ("tx-04", "Electricity & Water Bill", 2450.0, "expense", "Bills", "2026-11-04", "UPI", "Bescom monthly bill payment", "2026-11-04 18:00:00"),
        ("tx-05", "Freelance UI Design Project", 28000.0, "income", "Freelancing", "2026-11-06", "UPI", "Fintech mobile app wireframes", "2026-11-06 16:45:00"),
        ("tx-06", "Weekend Dinner with Friends", 2150.0, "expense", "Food", "2026-11-08", "UPI", "Burmese Kitchen celebration", "2026-11-08 21:10:00"),
        ("tx-07", "Fuel - Shell Petrol Pump", 1800.0, "expense", "Travel", "2026-11-10", "Card", "Car tank full refill", "2026-11-10 11:30:00"),
        ("tx-08", "Myntra Winter Clothing Sale", 4320.0, "expense", "Shopping", "2026-11-12", "Card", "Jackets and sweater", "2026-11-12 19:40:00"),
        ("tx-09", "Dental Checkup & Cleaning", 1800.0, "expense", "Healthcare", "2026-11-15", "UPI", "Routine bi-annual dental cleaning", "2026-11-15 11:00:00"),
        ("tx-10", "Stock Dividend Payout", 3450.0, "income", "Investments", "2026-11-16", "Bank Transfer", "Q3 dividend credit from TCS", "2026-11-16 12:00:00"),
        ("tx-11", "Swiggy Food Delivery", 680.0, "expense", "Food", "2026-11-18", "UPI", "Biryani dinner", "2026-11-18 20:30:00"),
        ("tx-12", "Movie Night - IMAX Tickets", 1100.0, "expense", "Entertainment", "2026-11-20", "Card", "Weekend movie with popcorn", "2026-11-20 18:15:00"),
        ("tx-13", "Online Python & AI Course", 1499.0, "expense", "Education", "2026-11-22", "Card", "Udemy certification course", "2026-11-22 15:40:00"),
        ("tx-14", "Metro Card Recharge", 1000.0, "expense", "Travel", "2026-11-24", "UPI", "Monthly transit card recharge", "2026-11-24 09:00:00"),
        ("tx-15", "Consulting Side Gig Payment", 15000.0, "income", "Freelancing", "2026-11-26", "Bank Transfer", "Frontend architectural review", "2026-11-26 17:30:00"),
        ("tx-16", "Zomato Lunch Order", 450.0, "expense", "Food", "2026-11-28", "UPI", "Office lunch thali", "2026-11-28 13:10:00"),
        ("tx-17", "Pharmacy Medicines", 850.0, "expense", "Healthcare", "2026-11-29", "Cash", "Vitamins and first aid refill", "2026-11-29 18:20:00"),
        
        # Previous Month (Oct 2026)
        ("tx-18", "October Salary Credit", 95000.0, "income", "Salary", "2026-10-01", "Bank Transfer", "TechCorp monthly salary", "2026-10-01 09:30:00"),
        ("tx-19", "October Rent Payment", 22000.0, "expense", "Rent", "2026-10-01", "Bank Transfer", "October flat rental", "2026-10-01 10:00:00"),
        ("tx-20", "Diwali Festival Gifts & Sweets", 8500.0, "expense", "Shopping", "2026-10-18", "Card", "Diwali festive shopping", "2026-10-18 16:00:00"),
        ("tx-21", "October Food & Dining", 11200.0, "expense", "Food", "2026-10-25", "Card", "Monthly cumulative dining", "2026-10-25 20:00:00"),
        ("tx-22", "Freelance Website Delivery", 32000.0, "income", "Freelancing", "2026-10-28", "Bank Transfer", "Final milestone payment", "2026-10-28 17:00:00"),
        
        # September 2026
        ("tx-23", "September Salary Credit", 95000.0, "income", "Salary", "2026-09-01", "Bank Transfer", "TechCorp monthly salary", "2026-09-01 09:30:00"),
        ("tx-24", "September Rent Payment", 22000.0, "expense", "Rent", "2026-09-01", "Bank Transfer", "September rent", "2026-09-01 10:00:00"),
        ("tx-25", "September Expenses Cumulative", 28400.0, "expense", "Food", "2026-09-28", "Card", "Living expenses & bills", "2026-09-28 19:00:00"),
    ]

    for tx in sample_txs:
        cursor.execute("""
            INSERT OR REPLACE INTO transactions (id, title, amount, type, category, date, payment_method, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, tx)

    conn.commit()


class RequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=STATIC_DIR, **kwargs)

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def _send_json(self, data, status=200):
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False, default=str).encode("utf-8"))

    def _send_error(self, message, status=400):
        self._send_json({"error": message}, status=status)

    def _read_json_body(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length == 0:
            return {}
        body = self.rfile.read(content_length)
        return json.loads(body.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # API Routes
        if path.startswith("/api/"):
            if path == "/api/health":
                self._send_json({"status": "ok", "app": "Personal Expense Tracker", "now": datetime.now().isoformat()})
                return

            if path == "/api/data":
                conn = get_db()
                cursor = conn.cursor()

                cursor.execute("SELECT * FROM transactions ORDER BY date DESC, created_at DESC")
                transactions = [dict(row) for row in cursor.fetchall()]

                cursor.execute("SELECT * FROM budgets")
                budgets = [dict(row) for row in cursor.fetchall()]

                cursor.execute("SELECT * FROM goals ORDER BY created_at DESC")
                goals = [dict(row) for row in cursor.fetchall()]

                cursor.execute("SELECT * FROM categories ORDER BY is_default DESC, name ASC")
                categories = [dict(row) for row in cursor.fetchall()]

                cursor.execute("SELECT * FROM recurring ORDER BY next_date ASC")
                recurring = [dict(row) for row in cursor.fetchall()]

                conn.close()

                self._send_json({
                    "transactions": transactions,
                    "budgets": budgets,
                    "goals": goals,
                    "categories": categories,
                    "recurring": recurring
                })
                return

            if path == "/api/transactions":
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM transactions ORDER BY date DESC, created_at DESC")
                txs = [dict(r) for r in cursor.fetchall()]
                conn.close()
                self._send_json(txs)
                return

            if path == "/api/budgets":
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM budgets")
                budgets = [dict(r) for r in cursor.fetchall()]
                conn.close()
                self._send_json(budgets)
                return

            if path == "/api/goals":
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM goals ORDER BY created_at DESC")
                goals = [dict(r) for r in cursor.fetchall()]
                conn.close()
                self._send_json(goals)
                return

            if path == "/api/categories":
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM categories ORDER BY is_default DESC, name ASC")
                cats = [dict(r) for r in cursor.fetchall()]
                conn.close()
                self._send_json(cats)
                return

            if path == "/api/recurring":
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM recurring ORDER BY next_date ASC")
                rec = [dict(r) for r in cursor.fetchall()]
                conn.close()
                self._send_json(rec)
                return

            self._send_error("Endpoint not found", 404)
            return

        # Serve static files
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if not path.startswith("/api/"):
            self._send_error("Not found", 404)
            return

        body = self._read_json_body()

        if path == "/api/transactions":
            required = ["title", "amount", "type", "category", "date"]
            for field in required:
                if field not in body:
                    self._send_error(f"Missing required field: {field}")
                    return

            tx_id = body.get("id") or f"tx-{int(datetime.now().timestamp() * 1000)}"
            title = body["title"].strip()
            amount = float(body["amount"])
            tx_type = body["type"]
            category = body["category"]
            date_val = body["date"]
            payment_method = body.get("payment_method", "Cash")
            notes = body.get("notes", "")
            created_at = body.get("created_at") or datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO transactions (id, title, amount, type, category, date, payment_method, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (tx_id, title, amount, tx_type, category, date_val, payment_method, notes, created_at))
            conn.commit()

            cursor.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,))
            created_tx = dict(cursor.fetchone())
            conn.close()

            self._send_json(created_tx, status=201)
            return

        if path == "/api/budgets":
            category = body.get("category", "Overall")
            amount = float(body.get("amount", 0))
            month = body.get("month", datetime.now().strftime("%Y-%m"))
            budget_id = body.get("id") or f"b-{category.lower().replace(' ', '-')}"

            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO budgets (id, category, amount, month)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(category) DO UPDATE SET amount = excluded.amount, month = excluded.month
            """, (budget_id, category, amount, month))
            conn.commit()
            conn.close()

            self._send_json({"success": True, "id": budget_id, "category": category, "amount": amount, "month": month})
            return

        if path == "/api/goals":
            goal_id = body.get("id") or f"g-{int(datetime.now().timestamp() * 1000)}"
            title = body.get("title", "New Goal").strip()
            target_amount = float(body.get("target_amount", 0))
            current_amount = float(body.get("current_amount", 0))
            target_date = body.get("target_date", "")
            icon = body.get("icon", "target")
            color = body.get("color", "#8B5CF6")
            created_at = datetime.now().strftime("%Y-%m-%d")

            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO goals (id, title, target_amount, current_amount, target_date, icon, color, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (goal_id, title, target_amount, current_amount, target_date, icon, color, created_at))
            conn.commit()
            cursor.execute("SELECT * FROM goals WHERE id = ?", (goal_id,))
            goal = dict(cursor.fetchone())
            conn.close()

            self._send_json(goal, status=201)
            return

        if path == "/api/categories":
            name = body.get("name", "").strip()
            cat_type = body.get("type", "expense")
            icon = body.get("icon", "tag")
            color = body.get("color", "#8B5CF6")
            cat_id = body.get("id") or f"cat-{int(datetime.now().timestamp() * 1000)}"

            if not name:
                self._send_error("Category name required")
                return

            conn = get_db()
            cursor = conn.cursor()
            try:
                cursor.execute("""
                    INSERT INTO categories (id, name, type, icon, color, is_default)
                    VALUES (?, ?, ?, ?, ?, 0)
                """, (cat_id, name, cat_type, icon, color))
                conn.commit()
                cursor.execute("SELECT * FROM categories WHERE id = ?", (cat_id,))
                cat = dict(cursor.fetchone())
                conn.close()
                self._send_json(cat, status=201)
            except sqlite3.IntegrityError:
                conn.close()
                self._send_error("Category already exists")
            return

        if path == "/api/recurring":
            rec_id = body.get("id") or f"r-{int(datetime.now().timestamp() * 1000)}"
            title = body.get("title", "").strip()
            amount = float(body.get("amount", 0))
            rec_type = body.get("type", "expense")
            category = body.get("category", "Bills")
            frequency = body.get("frequency", "Monthly")
            next_date = body.get("next_date", date.today().isoformat())
            payment_method = body.get("payment_method", "Bank Transfer")
            notes = body.get("notes", "")

            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO recurring (id, title, amount, type, category, frequency, next_date, payment_method, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (rec_id, title, amount, rec_type, category, frequency, next_date, payment_method, notes))
            conn.commit()
            cursor.execute("SELECT * FROM recurring WHERE id = ?", (rec_id,))
            rec = dict(cursor.fetchone())
            conn.close()
            self._send_json(rec, status=201)
            return

        if path.startswith("/api/recurring/") and path.endswith("/execute"):
            rec_id = path.split("/")[3]
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM recurring WHERE id = ?", (rec_id,))
            row = cursor.fetchone()
            if not row:
                conn.close()
                self._send_error("Recurring rule not found", 404)
                return

            r = dict(row)
            tx_id = f"tx-rec-{int(datetime.now().timestamp() * 1000)}"
            today_str = date.today().isoformat()
            now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            cursor.execute("""
                INSERT INTO transactions (id, title, amount, type, category, date, payment_method, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (tx_id, r["title"], r["amount"], r["type"], r["category"], today_str, r["payment_method"], f"Recurring: {r['notes']}", now_str))

            cursor.execute("""
                UPDATE recurring SET last_processed = ? WHERE id = ?
            """, (today_str, rec_id))
            conn.commit()

            cursor.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,))
            tx = dict(cursor.fetchone())
            conn.close()
            self._send_json({"success": True, "transaction": tx})
            return

        if path == "/api/reset":
            mode = body.get("mode", "sample") # 'sample' or 'empty'
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM transactions")
            cursor.execute("DELETE FROM budgets")
            cursor.execute("DELETE FROM goals")
            cursor.execute("DELETE FROM recurring")
            cursor.execute("DELETE FROM categories WHERE is_default = 0")
            conn.commit()

            if mode == "sample":
                seed_sample_data(conn)

            conn.close()
            self._send_json({"success": True, "mode": mode})
            return

        self._send_error("Endpoint not found", 404)

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        if path.startswith("/api/transactions/"):
            tx_id = path.replace("/api/transactions/", "")
            conn = get_db()
            cursor = conn.cursor()

            cursor.execute("""
                UPDATE transactions
                SET title = ?, amount = ?, type = ?, category = ?, date = ?, payment_method = ?, notes = ?
                WHERE id = ?
            """, (
                body.get("title"),
                float(body.get("amount")),
                body.get("type"),
                body.get("category"),
                body.get("date"),
                body.get("payment_method"),
                body.get("notes", ""),
                tx_id
            ))
            conn.commit()
            cursor.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,))
            updated = cursor.fetchone()
            conn.close()
            if updated:
                self._send_json(dict(updated))
            else:
                self._send_error("Transaction not found", 404)
            return

        if path.startswith("/api/goals/"):
            goal_id = path.replace("/api/goals/", "")
            conn = get_db()
            cursor = conn.cursor()

            # Handle deposit or full update
            if "deposit" in body:
                deposit_val = float(body["deposit"])
                cursor.execute("""
                    UPDATE goals
                    SET current_amount = current_amount + ?
                    WHERE id = ?
                """, (deposit_val, goal_id))
            else:
                cursor.execute("""
                    UPDATE goals
                    SET title = ?, target_amount = ?, current_amount = ?, target_date = ?, icon = ?, color = ?
                    WHERE id = ?
                """, (
                    body.get("title"),
                    float(body.get("target_amount")),
                    float(body.get("current_amount")),
                    body.get("target_date"),
                    body.get("icon"),
                    body.get("color"),
                    goal_id
                ))

            conn.commit()
            cursor.execute("SELECT * FROM goals WHERE id = ?", (goal_id,))
            updated = cursor.fetchone()
            conn.close()
            if updated:
                self._send_json(dict(updated))
            else:
                self._send_error("Goal not found", 404)
            return

        self._send_error("Endpoint not found", 404)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/transactions/"):
            tx_id = path.replace("/api/transactions/", "")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM transactions WHERE id = ?", (tx_id,))
            deleted = cursor.rowcount > 0
            conn.commit()
            conn.close()
            self._send_json({"success": deleted, "id": tx_id})
            return

        if path.startswith("/api/budgets/"):
            b_id = path.replace("/api/budgets/", "")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM budgets WHERE id = ? OR category = ?", (b_id, b_id))
            conn.commit()
            conn.close()
            self._send_json({"success": True, "id": b_id})
            return

        if path.startswith("/api/goals/"):
            g_id = path.replace("/api/goals/", "")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM goals WHERE id = ?", (g_id,))
            conn.commit()
            conn.close()
            self._send_json({"success": True, "id": g_id})
            return

        if path.startswith("/api/categories/"):
            c_id = path.replace("/api/categories/", "")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM categories WHERE (id = ? OR name = ?) AND is_default = 0", (c_id, c_id))
            conn.commit()
            conn.close()
            self._send_json({"success": True, "id": c_id})
            return

        if path.startswith("/api/recurring/"):
            r_id = path.replace("/api/recurring/", "")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM recurring WHERE id = ?", (r_id,))
            conn.commit()
            conn.close()
            self._send_json({"success": True, "id": r_id})
            return

        self._send_error("Endpoint not found", 404)


def run():
    init_db()
    server_address = ("127.0.0.1", PORT)
    httpd = http.server.ThreadingHTTPServer(server_address, RequestHandler)
    print(f"================================================================")
    print(f"  Expense Tracker Server running at http://127.0.0.1:{PORT}")
    print(f"  Database file: {DB_FILE}")
    print(f"  Press Ctrl+C to stop.")
    print(f"================================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        httpd.server_close()


if __name__ == "__main__":
    run()
