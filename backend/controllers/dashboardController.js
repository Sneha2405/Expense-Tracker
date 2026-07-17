import Income from "../models/incomeModel.js";
import Expense from "../models/expenseModel.js";

// Helper: Get date filter
const getDateFilter = (range) => {
  const now = new Date();
  let start;

  switch (range) {
    case "daily":
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "weekly":
      const firstDayOfWeek = now.getDate() - now.getDay();
      start = new Date(now.setDate(firstDayOfWeek));
      start.setHours(0, 0, 0, 0);
      break;
    case "monthly":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "yearly":
      start = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      start = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return { $gte: start, $lte: new Date() };
};

// @desc    Get dashboard metrics and transactions
// @route   GET /api/dashboard/overview
// @access  Private
export const getDashboardOverview = async (req, res) => {
  const { range = "monthly" } = req.query;

  try {
    const dateFilter = getDateFilter(range);

    const [incomes, expenses] = await Promise.all([
      Income.find({ userId: req.user.id, date: dateFilter }),
      Expense.find({ userId: req.user.id, date: dateFilter }),
    ]);

    const monthlyIncome = incomes.reduce((acc, cur) => acc + Number(cur.amount || 0), 0);
    const monthlyExpense = expenses.reduce((acc, cur) => acc + Number(cur.amount || 0), 0);
    const savings = monthlyIncome - monthlyExpense;
    const savingsRate = monthlyIncome === 0 ? 0 : Math.round((savings / monthlyIncome) * 100);

    const recentTransactions = [
      ...incomes.map((i) => ({
        id: i._id,
        description: i.description,
        amount: i.amount,
        category: i.category,
        date: i.date,
        type: "income",
        createdAt: i.createdAt,
      })),
      ...expenses.map((e) => ({
        id: e._id,
        description: e.description,
        amount: e.amount,
        category: e.category,
        date: e.date,
        type: "expense",
        createdAt: e.createdAt,
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const spendByCategory = {};
    for (const exp of expenses) {
      const cat = exp.category || "Other";
      spendByCategory[cat] = (spendByCategory[cat] || 0) + Number(exp.amount || 0);
    }

    const expenseDistribution = Object.entries(spendByCategory).map(([category, amount]) => ({
      category,
      amount,
      percent: monthlyExpense === 0 ? 0 : Math.round((amount / monthlyExpense) * 100),
    }));

    res.status(200).json({
      success: true,
      data: {
        monthlyIncome,
        monthlyExpense,
        savings,
        savingsRate,
        recentTransactions: recentTransactions.slice(0, 10), // return top 10 recent
        spendByCategory,
        expenseDistribution,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};