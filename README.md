# 💰 ExpenseTracker — Premium Personal Budgeting & Financial Analytics Platform

ExpenseTracker is a modern MERN-stack financial management application built to help users manage their budgets, monitor expenses, track incomes, and analyze spending patterns with clean, dynamic visual aids.

---

## 🌟 Core Features

1.  **📊 Premium Dashboard & Gauges:** Real-time visibility into your total balance, monthly expenditures, and savings rate. Uses animated radial gauges to track budget milestones.
2.  **📈 Interactive Financial Charting:** Dynamic, interactive pie charts powered by **Recharts** displaying category distributions (e.g. food, housing, entertainment) for quick scans.
3.  **💳 Comprehensive Transaction Ledger:** Detailed records for both Incomes and Expenses supporting inline CRUD edits, category icons, and search/filter patterns.
4.  **🔐 Secure Auth Ecosystem:** User sign-up and login utilizing password hashing (bcrypt), token authentication (JWT), and persistent or session-based storage state controls.
5.  **📥 Direct Spreadsheet Reporting:** Client-side CSV backup generation and backend Excel exporter support via **ExcelJS** for downloading full ledger audits.
6.  **📱 Collapsible Sidebar & Layouts:** Fully responsive screen layouts with responsive collapsible desktop sidebars and floating mobile overlay drawers.

---

## 📁 Architecture & Directory Structure

```text
ExpenseTracker/
├── frontend/                 # Client UI (Vite + React)
│   ├── src/
│   │   ├── assets/           # Tailwinds classes & colors config
│   │   ├── components/       # Layouts, Sidebar, Navbar, modals, & items
│   │   ├── pages/            # Dashboard, Income, Expense, & Profile pages
│   │   ├── utils/            # Client-side export utilities
│   │   ├── App.jsx           # Routing & global auth gate
│   │   └── main.jsx          # DOM mounting entry
│   ├── package.json
│   └── vite.config.js        # Vite + Tailwind compiler plugins
│
└── backend/                  # Server API (Express + Mongoose)
    ├── config/               # Database connection
    ├── controllers/          # Business logic (Dashboard, User, Income, Expense)
    ├── middleware/           # JWT security guards
    ├── models/               # MongoDB Schemas (User, Income, Expense)
    ├── routes/               # API route maps
    ├── package.json
    └── server.js             # API entrypoint listener
```

---

## ⚙️ Quick Start & Setup

### Prerequisites
*   [Node.js](https://nodejs.org/) installed locally (v18+ recommended)
*   [MongoDB Community Server](https://www.mongodb.com/try/download/community) installed locally on Windows

### 1. Environment Configurations
Create a environment configuration file inside the **frontend** folder:

*   **File Path:** `frontend/.env`
*   **Content:**
    ```env
    VITE_API_URL=http://localhost:4000
    ```

---

### 2. Dependency Installations
Open VS Code terminal and install dependencies for both the frontend and backend folders:

*   **Install Backend Packages:**
    ```powershell
    cd backend
    npm install
    cd ..
    ```
*   **Install Frontend Packages:**
    ```powershell
    cd frontend
    npm install --legacy-peer-deps
    cd ..
    ```

---

### 3. Start Development Servers

Open three separate terminals in VS Code:

#### 🗄️ Terminal 1: Start MongoDB
```powershell
& "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath .\backend\data
```

#### 🔌 Terminal 2: Start Backend API
```powershell
cd backend
npm run dev
```

#### 💻 Terminal 3: Start Frontend Client
```powershell
cd frontend
npm run dev
```

---

## 🗄️ Database Local Setup
When running MongoDB locally via the terminal, all database files are stored inside your project at `backend/data`. This allows you to easily move the project to other folders or backup database files by archiving the project directory.

To inspect your local database visually, connect **MongoDB Compass** to:
`mongodb://localhost:27017`

---

## 📈 Future Roadmap
- [ ] Multi-currency support and real-time exchange rate conversions.
- [ ] Recurring transaction scheduler for monthly utility bills.
- [ ] AI-driven financial suggestions and saving tips chatbot.
- [ ] Expense limit notifications and monthly warning alerts.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
