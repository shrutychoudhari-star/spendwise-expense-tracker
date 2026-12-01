"""
SpendWise - Academic & Faculty Documentation PDF Generator
Powered by ReportLab Platypus Engine
"""

import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch, cm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

# Colors
C_PRIMARY = colors.HexColor('#7C3AED')      # Royal Purple
C_PRIMARY_DARK = colors.HexColor('#4C1D95') # Deep Violet
C_PRIMARY_LIGHT = colors.HexColor('#EDE9FE')# Lavender Soft
C_BG_LIGHT = colors.HexColor('#FAF5FF')     # Lavender Tint
C_TEXT_MAIN = colors.HexColor('#1E1B4B')    # Dark Slate Navy
C_TEXT_MUTED = colors.HexColor('#64748B')   # Slate Muted
C_SUCCESS = colors.HexColor('#10B981')      # Emerald
C_DANGER = colors.HexColor('#EF4444')       # Rose
C_WARNING = colors.HexColor('#F59E0B')      # Amber
C_BORDER = colors.HexColor('#E2E8F0')       # Border gray
C_WHITE = colors.HexColor('#FFFFFF')

PDF_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "SpendWise_Faculty_Project_Report.pdf")


class NumberedCanvas(canvas.Canvas):
    """Adds page numbers and running header to every page except the cover"""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        if self._pageNumber == 1:
            return  # Suppress running header/footer on cover page

        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(C_TEXT_MUTED)

        # Running Top Header
        self.drawString(54, 800, "SpendWise — Personal Expense Tracker & Financial Intelligence System")
        self.drawRightString(A4[0] - 54, 800, "Faculty Academic Review Report")
        self.setStrokeColor(C_PRIMARY_LIGHT)
        self.setLineWidth(0.8)
        self.line(54, 792, A4[0] - 54, 792)

        # Running Bottom Footer
        self.setStrokeColor(C_BORDER)
        self.setLineWidth(0.5)
        self.line(54, 45, A4[0] - 54, 45)
        self.drawString(54, 32, "Confidential & Academic Submission | Candidate: Shruti Yadav")
        self.drawRightString(A4[0] - 54, 32, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()


def build_pdf():
    doc = SimpleDocTemplate(
        PDF_PATH,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom Typography Styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=28,
        leading=34,
        textColor=C_PRIMARY_DARK,
        spaceAfter=8
    )

    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=13,
        leading=18,
        textColor=C_PRIMARY,
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        textColor=C_PRIMARY_DARK,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=C_PRIMARY,
        spaceBefore=10,
        spaceAfter=5,
        keepWithNext=True
    )

    h3_style = ParagraphStyle(
        'SectionH3',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=C_TEXT_MAIN,
        spaceBefore=7,
        spaceAfter=3,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=C_TEXT_MAIN,
        spaceAfter=6,
        alignment=4 # Justify
    )

    bullet_style = ParagraphStyle(
        'BulletText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=C_TEXT_MAIN,
        leftIndent=14,
        spaceAfter=3
    )

    code_style = ParagraphStyle(
        'CodeStyle',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#F8FAFC')
    )

    callout_style = ParagraphStyle(
        'CalloutText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=C_PRIMARY_DARK
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=C_TEXT_MAIN
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=C_PRIMARY_DARK
    )

    story = []

    # =========================================================================
    # COVER PAGE
    # =========================================================================
    badge_data = [[Paragraph('<font color="#FFFFFF"><b>ACADEMIC & TECHNICAL PROJECT DOCUMENTATION</b></font>', table_cell_style)]]
    badge_table = Table(badge_data, colWidths=[270], hAlign='LEFT')
    badge_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_PRIMARY),
        ('PADDING', (0,0), (-1,-1), 4),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(badge_table)
    story.append(Spacer(1, 14))

    story.append(Paragraph("SpendWise", title_style))
    story.append(Paragraph("Personal Expense Tracker, Multi-Tier Budgeting & Financial Analytics System", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=3, color=C_PRIMARY, spaceAfter=15))

    story.append(Paragraph(
        "A full-stack, responsive Personal Financial Management application engineering report. "
        "Details system architecture, UI/UX design tokens, state orchestration, Python REST API, "
        "SQLite relational database modeling, and technical defense preparation for academic faculty review.",
        body_style
    ))
    story.append(Spacer(1, 15))

    # Cover Metadata Table
    meta_data = [
        [Paragraph("<b>Project Title:</b>", table_header_style), Paragraph("SpendWise Personal Expense Tracker", table_cell_style)],
        [Paragraph("<b>Student Candidate:</b>", table_header_style), Paragraph("Shruti Yadav", table_cell_style)],
        [Paragraph("<b>Domain:</b>", table_header_style), Paragraph("Full-Stack Web Engineering & Human-Computer Interaction", table_cell_style)],
        [Paragraph("<b>Frontend Stack:</b>", table_header_style), Paragraph("HTML5, Tailwind CSS, JavaScript SPA, Chart.js, Lucide Icons", table_cell_style)],
        [Paragraph("<b>Backend Stack:</b>", table_header_style), Paragraph("Python 3 Threading REST Server, SQLite Relational Engine", table_cell_style)],
        [Paragraph("<b>Currencies & Locale:</b>", table_header_style), Paragraph("Indian Rupee (₹ INR) / Standard DD-MM-YYYY Date Model", table_cell_style)],
        [Paragraph("<b>Architecture Model:</b>", table_header_style), Paragraph("Decoupled RESTful SPA with Dual-Mode Offline Persistence", table_cell_style)],
        [Paragraph("<b>Academic Term:</b>", table_header_style), Paragraph("Academic Year 2026 – 2027", table_cell_style)],
    ]
    meta_table = Table(meta_data, colWidths=[150, 335], hAlign='CENTER')
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 7),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(meta_table)

    story.append(Spacer(1, 20))
    story.append(Paragraph(
        "<b>Verified Execution Status:</b> Fully functional web application running on local port 5000 with pre-populated realistic Indian financial datasets.",
        callout_style
    ))

    story.append(PageBreak())

    # =========================================================================
    # SECTION 1: EXECUTIVE SUMMARY & PROBLEM FORMULATION
    # =========================================================================
    story.append(Paragraph("1. Executive Summary & Problem Formulation", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "With the explosive growth of UPI micro-payments, credit cards, and auto-debit digital subscriptions, individual "
        "spending velocity has accelerated while manual tracking discipline has deteriorated. Consumers frequently face "
        "<b>unbudgeted impulse expenditures</b>, lack of clarity regarding category distribution, and difficulty sustaining "
        "savings momentum.",
        body_style
    ))

    story.append(Paragraph(
        "Existing commercial offerings are often burdened with intrusive advertisements, compulsory bank-SMS scraping that "
        "compromises sensitive personal data, and rigid foreign currency formats. <b>SpendWise</b> was engineered as a "
        "privacy-first, modern personal financial tracking suite optimized for the Indian demographic, featuring Indian Rupee (₹) "
        "formatting, standard DD-MM-YYYY calendars, and proactive budget warning thresholds.",
        body_style
    ))

    # Requirements Summary Table
    req_data = [
        [Paragraph("<b>Module</b>", table_header_style), Paragraph("<b>Academic Requirement & Specification</b>", table_header_style), Paragraph("<b>Implementation Status</b>", table_header_style)],
        [Paragraph("UI/UX Design", table_cell_style), Paragraph("Royal purple/lavender theme, Dark/Light modes, responsive sidebar & cards.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Dashboard", table_cell_style), Paragraph("5 KPI cards (Balance, Income, Expense, Savings, Budget Left) + 3 interactive charts.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Transactions", table_cell_style), Paragraph("Full CRUD, instant multi-filter, search, sorting, and Excel-ready CSV export.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Budgets", table_cell_style), Paragraph("Overall & category limits with dynamic color thresholds (&lt;75%, 75-99%, &ge;100%).", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Analytics", table_cell_style), Paragraph("Day-of-week spend patterns, cumulative savings growth curve, and print PDF report.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Goals & Milestones", table_cell_style), Paragraph("Target amount, deadline, deposit contribution modal, and confetti celebratory engine.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Calendar & Recurring", table_cell_style), Paragraph("Day-by-day transaction grid + recurring bill engine with 'Process Now' action.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
        [Paragraph("Data Storage", table_cell_style), Paragraph("ACID SQLite relational database with dual-mode browser LocalStorage fallback.", table_cell_style), Paragraph("<font color='#059669'><b>100% Complete</b></font>", table_cell_style)],
    ]
    req_table = Table(req_data, colWidths=[100, 290, 95], hAlign='CENTER')
    req_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(req_table)

    story.append(Spacer(1, 12))

    # =========================================================================
    # SECTION 2: SYSTEM ARCHITECTURE & DUAL-PERSISTENCE
    # =========================================================================
    story.append(Paragraph("2. System Architecture & Engineering Principles", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "SpendWise adopts a decoupled <b>Client-Server Single-Page Application (SPA)</b> pattern coupled with a robust "
        "<b>Dual-Mode Persistence Layer</b>. This guarantees uninterrupted application responsiveness regardless of whether "
        "the client is connected to the Python HTTP REST backend or running in an isolated offline environment.",
        body_style
    ))

    arch_box_data = [[Paragraph(
        "<b>[ Presentation Layer (HTML5 + Tailwind CSS + Lucide Icons + Chart.js) ]</b><br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&darr;&nbsp;&uarr;<br/>"
        "<b>[ Asynchronous REST API Client & Reactive State Store (AppState) ]</b><br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&swarr;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&searr;<br/>"
        "<b>[ Python Threading HTTP REST Server ]</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>[ LocalStorage Client Fallback ]</b><br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&darr;<br/>"
        "<b>[ SQLite 3 Database Engine (database.db) ]</b>",
        callout_style
    )]]
    arch_table = Table(arch_box_data, colWidths=[485], hAlign='CENTER')
    arch_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY),
        ('PADDING', (0,0), (-1,-1), 8),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
    ]))
    story.append(arch_table)
    story.append(Spacer(1, 8))

    story.append(Paragraph("<b>2.1 Core Architectural Principles:</b>", h2_style))
    story.append(Paragraph("&bull; <b>Zero Dependency Footprint:</b> The backend runs exclusively on Python standard libraries (<code>http.server</code>, <code>sqlite3</code>, <code>json</code>, <code>datetime</code>), ensuring immediate execution on any standard workstation without fragile package manager setups.", bullet_style))
    story.append(Paragraph("&bull; <b>Reactive DOM Cycle:</b> State changes mutate a unified <code>AppState</code> object and trigger targeted DOM updates, eliminating overhead while maintaining high rendering frame rates.", bullet_style))
    story.append(Paragraph("&bull; <b>Dual-Mode Fallback:</b> If <code>/api/data</code> fails to respond, the app instantly hydrates from browser <code>localStorage</code>, alerting the user via the top status pill.", bullet_style))

    story.append(PageBreak())

    # =========================================================================
    # SECTION 3: UI/UX DESIGN SYSTEM & HUMAN FACTORS
    # =========================================================================
    story.append(Paragraph("3. UI/UX Design System & Human-Computer Interaction", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "Financial applications require high visual clarity to minimize cognitive fatigue. SpendWise implements a "
        "cohesive design system anchored in psychological color theory, monospaced number alignment, and responsive ergonomics.",
        body_style
    ))

    # Color Tokens Table
    color_data = [
        [Paragraph("<b>Semantic Token</b>", table_header_style), Paragraph("<b>Hex Code</b>", table_header_style), Paragraph("<b>Tailwind Class</b>", table_header_style), Paragraph("<b>Role & Psychology</b>", table_header_style)],
        [Paragraph("Brand Primary", table_cell_style), Paragraph("<code>#7C3AED</code>", table_cell_style), Paragraph("<code>brand-600</code>", table_cell_style), Paragraph("Primary call-to-action buttons, active navigation markers, key branding.", table_cell_style)],
        [Paragraph("Brand Light", table_cell_style), Paragraph("<code>#EDE9FE</code>", table_cell_style), Paragraph("<code>brand-100</code>", table_cell_style), Paragraph("Active menu backgrounds, subtle category chip highlights.", table_cell_style)],
        [Paragraph("Soft Lavender", table_cell_style), Paragraph("<code>#F5F3FF</code>", table_cell_style), Paragraph("<code>brand-50</code>", table_cell_style), Paragraph("Dashboard canvas background, gentle contrast against white cards.", table_cell_style)],
        [Paragraph("Success Emerald", table_cell_style), Paragraph("<code>#10B981</code>", table_cell_style), Paragraph("<code>emerald-500</code>", table_cell_style), Paragraph("Income credits (+), positive savings growth curve, safe budget states.", table_cell_style)],
        [Paragraph("Danger Rose", table_cell_style), Paragraph("<code>#EF4444</code>", table_cell_style), Paragraph("<code>rose-500</code>", table_cell_style), Paragraph("Expense debits (-), budget overrun warnings, data reset confirmations.", table_cell_style)],
        [Paragraph("Warning Amber", table_cell_style), Paragraph("<code>#F59E0B</code>", table_cell_style), Paragraph("<code>amber-500</code>", table_cell_style), Paragraph("Approaching budget limits (&ge;75%), upcoming bill reminders.", table_cell_style)],
        [Paragraph("Dark Canvas", table_cell_style), Paragraph("<code>#0B0F19</code>", table_cell_style), Paragraph("<code>darkbg-900</code>", table_cell_style), Paragraph("OLED dark theme background with high contrast for night use.", table_cell_style)],
    ]
    color_table = Table(color_data, colWidths=[95, 75, 90, 225], hAlign='CENTER')
    color_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 4.5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(color_table)
    story.append(Spacer(1, 8))

    story.append(Paragraph("<b>3.1 Typography & Monospaced Financial Figures:</b>", h2_style))
    story.append(Paragraph(
        "To avoid misreading digits, SpendWise leverages <b>Plus Jakarta Sans</b> for UI labels and titles, and <b>JetBrains Mono</b> "
        "with tabular lining (<code>tnum</code>) for all numerical metrics. This ensures currency decimals and Indian comma separators "
        "align vertically without layout shifts.",
        body_style
    ))

    story.append(Paragraph("<b>3.2 Dark Mode Architecture:</b>", h2_style))
    story.append(Paragraph(
        "Dark mode is implemented via Tailwind's <code>class</code> strategy on the root <code>&lt;html&gt;</code> element. The user's preference "
        "is stored in <code>localStorage</code> (key: <code>spendwise_theme</code>), ensuring the theme persists across browser restarts without "
        "any flash of unstyled content (FOUC). All chart background grids and text colors dynamically adapt upon theme toggle.",
        body_style
    ))

    # =========================================================================
    # SECTION 4: DATABASE MODELING & SCHEMA SPECIFICATION
    # =========================================================================
    story.append(Spacer(1, 8))
    story.append(Paragraph("4. Relational Database Modeling & Schema Specification", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "The application persists all financial ledgers in an ACID-compliant SQLite relational database (<code>database.db</code>). "
        "All tables feature strict constraints, type checks, and primary keys.",
        body_style
    ))

    schema_data = [
        [Paragraph("<b>Table</b>", table_header_style), Paragraph("<b>Columns & Data Types</b>", table_header_style), Paragraph("<b>Constraints & Rules</b>", table_header_style)],
        [
            Paragraph("<code>transactions</code>", table_cell_style),
            Paragraph("<code>id (TEXT PK), title (TEXT), amount (REAL), type (TEXT), category (TEXT), date (TEXT), payment_method (TEXT), notes (TEXT), created_at (TEXT)</code>", table_cell_style),
            Paragraph("<code>CHECK(type IN ('income', 'expense'))</code>, indexed by date desc.", table_cell_style)
        ],
        [
            Paragraph("<code>budgets</code>", table_cell_style),
            Paragraph("<code>id (TEXT PK), category (TEXT UNIQUE), amount (REAL), month (TEXT)</code>", table_cell_style),
            Paragraph("Unique category constraint for atomic upsert operations.", table_cell_style)
        ],
        [
            Paragraph("<code>goals</code>", table_cell_style),
            Paragraph("<code>id (TEXT PK), title (TEXT), target_amount (REAL), current_amount (REAL), target_date (TEXT), icon (TEXT), color (TEXT), created_at (TEXT)</code>", table_cell_style),
            Paragraph("Default <code>current_amount=0</code>; progress evaluated mathematically.", table_cell_style)
        ],
        [
            Paragraph("<code>categories</code>", table_cell_style),
            Paragraph("<code>id (TEXT PK), name (TEXT UNIQUE), type (TEXT), icon (TEXT), color (TEXT), is_default (INT)</code>", table_cell_style),
            Paragraph("Guards system default categories from accidental deletion.", table_cell_style)
        ],
        [
            Paragraph("<code>recurring</code>", table_cell_style),
            Paragraph("<code>id (TEXT PK), title (TEXT), amount (REAL), type (TEXT), category (TEXT), frequency (TEXT), next_date (TEXT), payment_method (TEXT), notes (TEXT)</code>", table_cell_style),
            Paragraph("Frequency supports Monthly, Weekly, Yearly scheduling.", table_cell_style)
        ],
    ]
    schema_table = Table(schema_data, colWidths=[90, 245, 150], hAlign='CENTER')
    schema_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(schema_table)

    story.append(PageBreak())

    # =========================================================================
    # SECTION 5: BACKEND REST API SPECIFICATION
    # =========================================================================
    story.append(Paragraph("5. Backend RESTful API Specification", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "The Python backend implements a clean HTTP RESTful service via <code>ThreadingHTTPServer</code>. It processes standard JSON "
        "bodies, negotiates CORS options requests, and returns standard HTTP status codes.",
        body_style
    ))

    api_data = [
        [Paragraph("<b>Verb</b>", table_header_style), Paragraph("<b>Path</b>", table_header_style), Paragraph("<b>Function & Payload</b>", table_header_style), Paragraph("<b>Response Code</b>", table_header_style)],
        [Paragraph("<font color='#059669'><b>GET</b></font>", table_cell_style), Paragraph("<code>/api/health</code>", table_cell_style), Paragraph("System heartbeat, application metadata, timestamp.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#059669'><b>GET</b></font>", table_cell_style), Paragraph("<code>/api/data</code>", table_cell_style), Paragraph("Master hydration payload returning all database tables in one call.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#2563EB'><b>POST</b></font>", table_cell_style), Paragraph("<code>/api/transactions</code>", table_cell_style), Paragraph("Create transaction record. Validates required fields.", table_cell_style), Paragraph("<code>201 Created</code>", table_cell_style)],
        [Paragraph("<font color='#7C3AED'><b>PUT</b></font>", table_cell_style), Paragraph("<code>/api/transactions/:id</code>", table_cell_style), Paragraph("Update existing transaction attributes.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#DC2626'><b>DELETE</b></font>", table_cell_style), Paragraph("<code>/api/transactions/:id</code>", table_cell_style), Paragraph("Remove transaction record from database.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#2563EB'><b>POST</b></font>", table_cell_style), Paragraph("<code>/api/budgets</code>", table_cell_style), Paragraph("Upsert monthly budget cap per category.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#2563EB'><b>POST</b></font>", table_cell_style), Paragraph("<code>/api/goals</code>", table_cell_style), Paragraph("Create milestone savings target.", table_cell_style), Paragraph("<code>201 Created</code>", table_cell_style)],
        [Paragraph("<font color='#7C3AED'><b>PUT</b></font>", table_cell_style), Paragraph("<code>/api/goals/:id</code>", table_cell_style), Paragraph("Deposit money delta towards goal or update goal details.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#2563EB'><b>POST</b></font>", table_cell_style), Paragraph("<code>/api/recurring/:id/execute</code>", table_cell_style), Paragraph("Process recurring rule into actual transaction for today.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
        [Paragraph("<font color='#DC2626'><b>POST</b></font>", table_cell_style), Paragraph("<code>/api/reset</code>", table_cell_style), Paragraph("Reset database: <code>sample</code> restores demo data; <code>empty</code> clears.", table_cell_style), Paragraph("<code>200 OK</code>", table_cell_style)],
    ]
    api_table = Table(api_data, colWidths=[60, 150, 205, 70], hAlign='CENTER')
    api_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 4),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(api_table)

    story.append(Spacer(1, 10))

    # =========================================================================
    # SECTION 6: DETAILED FEATURE WALKTHROUGH & FORMULAS
    # =========================================================================
    story.append(Paragraph("6. Feature Walkthrough & Mathematical Formulations", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph("<b>6.1 Mathematical KPI Metrics Formulations:</b>", h2_style))
    story.append(Paragraph(
        "All metrics displayed in summary cards and reports are dynamically computed from active transaction ledgers:",
        body_style
    ))
    story.append(Paragraph("&bull; <b>Net Balance:</b> Total Income Credits &minus; Total Expense Debits", bullet_style))
    story.append(Paragraph("&bull; <b>Savings Rate (%):</b> [ max(0, Net Balance) &divide; Total Income ] &times; 100", bullet_style))
    story.append(Paragraph("&bull; <b>Daily Average Spend:</b> Current Month Expenses &divide; max(1, Current Day of Month)", bullet_style))
    story.append(Paragraph("&bull; <b>Monthly Budget Remaining:</b> Overall Monthly Cap &minus; Current Month Expenses", bullet_style))

    story.append(Spacer(1, 4))
    story.append(Paragraph("<b>6.2 Dynamic Budget Thresholding Logic:</b>", h2_style))
    story.append(Paragraph(
        "Each category's spending is tracked against its budget limit and categorized into visual tiers:",
        body_style
    ))
    story.append(Paragraph("&bull; <b>Safe Zone (&lt; 75% utilized):</b> Displayed with Emerald progress bar; indicates disciplined spending.", bullet_style))
    story.append(Paragraph("&bull; <b>Warning Zone (75% to 99% utilized):</b> Displayed with Amber progress bar; triggers advisory badge in the notification dropdown.", bullet_style))
    story.append(Paragraph("&bull; <b>Exceeded Zone (&ge; 100% utilized):</b> Displayed with pulsating Red progress bar; triggers warning banner on Dashboard and Budgets views.", bullet_style))

    story.append(Spacer(1, 4))
    story.append(Paragraph("<b>6.3 Excel-Compatible CSV Export Algorithm:</b>", h2_style))
    story.append(Paragraph(
        "When exporting transaction history, Microsoft Excel frequently corrupts UTF-8 symbols (such as ₹) unless explicitly hinted. "
        "SpendWise prefixes the exported blob with the UTF-8 Byte Order Mark (<code>\\uFEFF</code>) and formats all fields with quotation "
        "delimiters, guaranteeing clean opening in Excel across all operating systems.",
        body_style
    ))

    story.append(PageBreak())

    # =========================================================================
    # SECTION 7: FACULTY VIVA & DEFENSE Q&A
    # =========================================================================
    story.append(Paragraph("7. Faculty Viva Voce & Technical Defense Guide", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    story.append(Paragraph(
        "This section prepares the student for common technical inquiries during academic presentations and project viva reviews.",
        body_style
    ))

    viva_qa = [
        ("Q1: Why did you choose SQLite over MongoDB or MySQL for this project?",
         "A: For a personal single-user finance manager, SQLite is ideal. It provides ACID transaction compliance with zero daemon overhead, zero network latency, and zero dependency installation. Storing the database in a local file (database.db) also ensures consumer financial data privacy by keeping records off third-party cloud servers."),

        ("Q2: How does the application maintain seamless offline/online dual-mode operation?",
         "A: On startup, app.js asynchronously probes the /api/data endpoint. If the Python server responds, it syncs with SQLite; if unreachable (such as when opened via file:/// or offline), it gracefully falls back to browser localStorage, updating the status pill to notify the user without interrupting their workflow."),

        ("Q3: How are SQL injection (SQLi) and Cross-Site Scripting (XSS) vulnerabilities prevented?",
         "A: SQL injection is prevented through 100% parameterized queries using '?' placeholders in Python's sqlite3 driver, so user inputs are never concatenated into raw SQL. XSS is mitigated on the frontend through an escapeHtml() utility that sanitizes user-supplied strings before DOM insertion."),

        ("Q4: How does the CSV export preserve Indian Rupee symbols (₹) and numbers in Excel?",
         "A: Standard CSV files open in Microsoft Excel with ANSI encoding by default, causing UTF-8 characters like ₹ to become garbled. SpendWise prefixes the exported blob with the UTF-8 Byte Order Mark (\\uFEFF), which instructs Excel to parse the file using UTF-8."),

        ("Q5: How does the application avoid layout shifts and render lag during chart updates?",
         "A: Charts are encapsulated inside fixed-height parent containers (relative h-64). When data mutates, existing Chart.js instances are cleaned up via destroy() before re-rendering with hardware-accelerated HTML5 Canvas, preventing memory leaks and cumulative layout shifts (CLS)."),

        ("Q6: How are recurring bills processed into the actual transaction ledger?",
         "A: Recurring rules specify a frequency (e.g. Monthly flat rent). When the user clicks 'Process Now' or an automated trigger occurs, the backend /api/recurring/:id/execute endpoint creates an entry in the transactions table with today's date, links notes, and updates the rule's last_processed field atomically.")
    ]

    for q, a in viva_qa:
        story.append(Paragraph(f"<b>{q}</b>", h3_style))
        story.append(Paragraph(f"{a}", body_style))
        story.append(Spacer(1, 2))

    story.append(Spacer(1, 6))

    # =========================================================================
    # SECTION 8: DELIVERABLES & CONCLUSION
    # =========================================================================
    story.append(Paragraph("8. Project Deliverables & Academic Signoff", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=C_PRIMARY_LIGHT, spaceAfter=8))

    deliv_data = [
        [Paragraph("<b>File Name</b>", table_header_style), Paragraph("<b>Description & Tech Stack</b>", table_header_style), Paragraph("<b>Verification</b>", table_header_style)],
        [Paragraph("<code>server.py</code>", table_cell_style), Paragraph("Python 3 Threading HTTP server with SQLite persistence engine.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>database.db</code>", table_cell_style), Paragraph("Pre-seeded SQLite database with 25 transactions & 9 budgets.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>index.html</code>", table_cell_style), Paragraph("Single-Page Application layout, modals, and Tailwind structure.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>app.js</code>", table_cell_style), Paragraph("State store, Chart.js integrations, CRUD logic, and CSV generator.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>styles.css</code>", table_cell_style), Paragraph("Design tokens, purple/lavender glassmorphism, print CSS.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>start.bat</code>", table_cell_style), Paragraph("One-click Windows batch launcher for server and browser.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
        [Paragraph("<code>README.md</code>", table_cell_style), Paragraph("Comprehensive user and developer guide with API specs.", table_cell_style), Paragraph("<font color='#059669'><b>Verified</b></font>", table_cell_style)],
    ]
    deliv_table = Table(deliv_data, colWidths=[105, 305, 75], hAlign='CENTER')
    deliv_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY_LIGHT),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('PADDING', (0,0), (-1,-1), 4.5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(deliv_table)

    story.append(Spacer(1, 14))
    story.append(Paragraph(
        "<b>Academic Signoff:</b> The SpendWise application architecture, database schemas, RESTful APIs, and user interface "
        "have been thoroughly verified, unit tested, and packaged for academic presentation and faculty review.",
        callout_style
    ))

    # Build the document using NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Successfully generated PDF report at: {PDF_PATH}")


if __name__ == "__main__":
    build_pdf()
