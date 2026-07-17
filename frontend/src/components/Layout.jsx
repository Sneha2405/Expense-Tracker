import React, { useState, useMemo, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  Utensils,
  Home,
  Car,
  ShoppingCart,
  Gift,
  Zap,
  Activity,
  ArrowUp,
  CreditCard,
  PiggyBank,
  RefreshCw,
  Info,
  ArrowDown
} from "lucide-react";
import axios from "axios";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { styles } from "../assets/dummyStyles";

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "https://tracker-expense-vercel-backend.vercel.app/api";

const CATEGORY_ICONS = {
  Food: <Utensils className="w-4 h-4" />,
  Housing: <Home className="w-4 h-4" />,
  Transport: <Car className="w-4 h-4" />,
  Shopping: <ShoppingCart className="w-4 h-4" />,
  Entertainment: <Gift className="w-4 h-4" />,
  Utilities: <Zap className="w-4 h-4" />,
  Healthcare: <Activity className="w-4 h-4" />,
  Salary: <ArrowUp className="w-4 h-4" />,
  Freelance: <CreditCard className="w-4 h-4" />,
  Savings: <PiggyBank className="w-4 h-4" />,
};

const filterTransactions = (transactions, frame) => {
  const now = new Date();
  const today = new Date(now).setHours(0, 0, 0, 0);

  switch (frame) {
    case "daily":
      return transactions.filter((t) => new Date(t.date) >= today);
    case "weekly": {
      const startOfWeek = new Date(today);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      return transactions.filter((t) => new Date(t.date) >= startOfWeek);
    }
    case "monthly":
      return transactions.filter(
        (t) => new Date(t.date).getMonth() === now.getMonth()
      );
    default:
      return transactions;
  }
};

const safeArrayFromResponse = (res) => {
  const body = res?.data;
  if (!body) return [];
  if (Array.isArray(body)) return body;
  if (Array.isArray(body.data)) return body.data;
  if (Array.isArray(body.incomes)) return body.incomes;
  if (Array.isArray(body.expenses)) return body.expenses;
  return [];
};

const Layout = ({ user, onLogout }) => {
  const [transactions, setTransactions] = useState([]);
  const [timeFrame, setTimeFrame] = useState("monthly");
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const location = useLocation();

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [incomeRes, expenseRes] = await Promise.all([
        axios.get(`${API_BASE}/income/get`, { headers }),
        axios.get(`${API_BASE}/expense/get`, { headers }),
      ]);

      const incomes = safeArrayFromResponse(incomeRes).map((i) => ({
        ...i,
        type: "income",
      }));
      const expenses = safeArrayFromResponse(expenseRes).map((e) => ({
        ...e,
        type: "expense",
      }));

      const allTransactions = [...incomes, ...expenses]
        .map((t) => ({
          id: t._id || t.id || t.id_str || Math.random().toString(36).slice(2),
          description: t.description || t.title || t.note || "",
          amount: t.amount != null ? Number(t.amount) : Number(t.value) || 0,
          date: t.date || t.createdAt || new Date().toISOString(),
          category: t.category || t.type || "Other",
          type: t.type,
          raw: t,
        }))
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      setTransactions(allTransactions);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(
        "Failed to fetch transactions",
        err?.response || err.message || err
      );
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transaction) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const endpoint =
        transaction.type === "income" ? "income/add" : "expense/add";
      await axios.post(`${API_BASE}/${endpoint}`, transaction, { headers });
      await fetchTransactions();
      return true;
    } catch (err) {
      console.error(
        "Failed to add transaction",
        err?.response || err.message || err
      );
      throw err;
    }
  };

  const editTransaction = async (id, transaction) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const endpoint =
        transaction.type === "income" ? "income/update" : "expense/update";
      await axios.put(`${API_BASE}/${endpoint}/${id}`, transaction, {
        headers,
      });
      await fetchTransactions();
      return true;
    } catch (err) {
      console.error(
        "Failed to edit transaction",
        err?.response || err.message || err
      );
      throw err;
    }
  };

  const deleteTransaction = async (id, type) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const endpoint = type === "income" ? "income/delete" : "expense/delete";
      await axios.delete(`${API_BASE}/${endpoint}/${id}`, { headers });
      await fetchTransactions();
      return true;
    } catch (err) {
      console.error(
        "Failed to delete transaction",
        err?.response || err.message || err
      );
      throw err;
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, timeFrame),
    [transactions, timeFrame]
  );

  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const last30DaysTransactions = transactions.filter(
      (t) => new Date(t.date) >= thirtyDaysAgo
    );

    const last30DaysIncome = last30DaysTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const last30DaysExpenses = last30DaysTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const allTimeIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const allTimeExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const savingsRate =
      last30DaysIncome > 0
        ? Math.round(
            ((last30DaysIncome - last30DaysExpenses) / last30DaysIncome) * 100
          )
        : 0;

    const last60DaysAgo = new Date(now);
    last60DaysAgo.setDate(now.getDate() - 60);

    const previous30DaysTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= last60DaysAgo && date < thirtyDaysAgo;
    });

    const previous30DaysExpenses = previous30DaysTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenseChange =
      previous30DaysExpenses > 0
        ? Math.round(
            ((last30DaysExpenses - previous30DaysExpenses) /
              previous30DaysExpenses) *
              100
          )
        : 0;

    return {
      totalTransactions: transactions.length,
      last30DaysIncome,
      last30DaysExpenses,
      last30DaysSavings: last30DaysIncome - last30DaysExpenses,
      allTimeIncome,
      allTimeExpenses,
      allTimeSavings: allTimeIncome - allTimeExpenses,
      last30DaysCount: last30DaysTransactions.length,
      savingsRate,
      expenseChange,
    };
  }, [transactions]);

  const timeFrameLabel = useMemo(
    () =>
      timeFrame === "daily"
        ? "Today"
        : timeFrame === "weekly"
        ? "This Week"
        : "This Month",
    [timeFrame]
  );

  const outletContext = {
    transactions: filteredTransactions,
    addTransaction,
    editTransaction,
    deleteTransaction,
    refreshTransactions: fetchTransactions,
    timeFrame,
    setTimeFrame,
    lastUpdated,
  };

  const getSavingsRating = (rate) =>
    rate > 30 ? "Excellent" : rate > 20 ? "Good" : "Needs improvement";

  const topCategories = useMemo(
    () =>
      Object.entries(
        transactions
          .filter((t) => t.type === "expense")
          .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
            return acc;
          }, {})
      )
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
    [transactions]
  );

  const displayedTransactions = showAllTransactions
    ? transactions
    : transactions.slice(0, 4);

  // Determine page title based on current path
  const getPageTitle = () => {
    switch (location.pathname) {
      case "/":
        return "Finance Dashboard";
      case "/income":
        return "Income Overview";
      case "/expense":
        return "Expense Overview";
      case "/profile":
        return "User Profile";
      default:
        return "ExpenseTracker";
    }
  };

  return (
    <div className={styles.layout.root}>
      {/* Sidebar Navigation */}
      <Sidebar collapsed={sidebarCollapsed} setCollapsed={sidebarCollapsed => setCollapsed(sidebarCollapsed)} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className={styles.layout.mainContainer(sidebarCollapsed)}>
        {/* Navbar */}
        <Navbar user={user} onLogout={onLogout} pageTitle={getPageTitle()} />

        {/* Inner Router Pages & Context */}
        <div className={styles.grid.main}>
          <div className={styles.grid.leftColumn}>
            <Outlet context={outletContext} />
          </div>

          {/* Right column sidebar showing summary widgets */}
          {location.pathname === "/" && (
            <div className={styles.grid.rightColumn}>
              {/* Spending by Category Card */}
              <div className={styles.cards.base}>
                <h3 className={styles.categories.title}>
                  <Info className={styles.categories.titleIcon} />
                  Top Spending Categories
                </h3>
                <div className={styles.categories.list}>
                  {topCategories.map(([category, amount]) => (
                    <div key={category} className={styles.categories.categoryItem}>
                      <div className="flex items-center gap-3">
                        <div className={styles.categories.categoryIconContainer}>
                          {CATEGORY_ICONS[category] || <Info className={styles.categories.categoryIcon} />}
                        </div>
                        <span className={styles.categories.categoryName}>{category}</span>
                      </div>
                      <span className={styles.categories.categoryAmount}>
                        ${Math.round(amount).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {topCategories.length === 0 && (
                    <p className="text-gray-500 text-sm text-center">No expense transactions recorded yet.</p>
                  )}
                </div>

                <div className={styles.categories.summaryContainer}>
                  <div className={styles.categories.summaryGrid}>
                    <div className={styles.categories.summaryIncomeCard}>
                      <span className={styles.categories.summaryTitle}>30d Income</span>
                      <span className={styles.categories.summaryValue}>
                        ${stats.last30DaysIncome.toLocaleString()}
                      </span>
                    </div>
                    <div className={styles.categories.summaryExpenseCard}>
                      <span className={styles.categories.summaryTitle}>30d Expenses</span>
                      <span className={styles.categories.summaryValue}>
                        ${stats.last30DaysExpenses.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions Card */}
              <div className={styles.cards.base}>
                <div className={styles.transactions.cardHeader}>
                  <h3 className={styles.transactions.cardTitle}>
                    Recent Activity
                  </h3>
                  <button onClick={fetchTransactions} className={styles.transactions.refreshButton}>
                    <RefreshCw className={styles.transactions.refreshIcon(loading)} />
                  </button>
                </div>

                <div className={styles.transactions.listContainer}>
                  {displayedTransactions.map((tx) => (
                    <div key={tx.id} className={styles.transactions.transactionItem}>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${styles.transactions.iconWrapper(tx.type)}`}>
                          {tx.type === 'income' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                        </div>
                        <div className={styles.transactions.details}>
                          <p className={styles.transactions.description}>{tx.description}</p>
                          <p className={styles.transactions.meta}>
                            {tx.category} • {new Date(tx.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className={styles.transactions.amount(tx.type)}>
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}

                  {displayedTransactions.length === 0 && (
                    <div className={styles.transactions.emptyState}>
                      <p className={styles.transactions.emptyText}>No recent activity</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Layout;
