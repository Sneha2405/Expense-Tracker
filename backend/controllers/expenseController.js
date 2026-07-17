import Expense from "../models/expenseModel.js";
import ExcelJS from "exceljs";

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

// @desc    Get all expenses for user
// @route   GET /api/expense/get
// @access  Private
export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json({ success: true, count: expenses.length, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a new expense
// @route   POST /api/expense/add
// @access  Private
export const addExpense = async (req, res) => {
  const { description, amount, category, date } = req.body;

  try {
    if (!description || amount == null || !category || !date) {
      return res.status(400).json({ success: false, message: "Please fill in all fields" });
    }

    const expense = await Expense.create({
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
      userId: req.user.id,
    });

    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update an expense
// @route   PUT /api/expense/update/:id
// @access  Private
export const updateExpense = async (req, res) => {
  const { id } = req.params;
  const { description, amount, category, date } = req.body;

  try {
    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    if (expense.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: "Not authorized to update this record" });
    }

    if (description) expense.description = description;
    if (amount != null) expense.amount = Number(amount);
    if (category) expense.category = category;
    if (date) expense.date = new Date(date);

    const updatedExpense = await expense.save();
    res.status(200).json({ success: true, data: updatedExpense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expense/delete/:id
// @access  Private
export const deleteExpense = async (req, res) => {
  const { id } = req.params;

  try {
    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    if (expense.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: "Not authorized to delete this record" });
    }

    await expense.deleteOne();
    res.status(200).json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get expense overview statistics
// @route   GET /api/expense/overview
// @access  Private
export const getExpenseOverview = async (req, res) => {
  const { range = "monthly" } = req.query;

  try {
    const dateFilter = getDateFilter(range);

    const expenses = await Expense.find({
      userId: req.user.id,
      date: dateFilter,
    }).sort({ date: -1 });

    const totalExpense = expenses.reduce((acc, cur) => acc + cur.amount, 0);
    const averageExpense =
      expenses.length > 0 ? totalExpense / expenses.length : 0;
    const numberOfTransactions = expenses.length;
    const recentTransactions = expenses.slice(0, 9);

    res.status(200).json({
      success: true,
      data: {
        totalExpense,
        averageExpense,
        numberOfTransactions,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download expense details in Excel
// @route   GET /api/expense/downloadexcel
// @access  Private
export const downloadExcel = async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Expenses");

    worksheet.columns = [
      { header: "Date", key: "date", width: 15 },
      { header: "Description", key: "description", width: 25 },
      { header: "Category", key: "category", width: 20 },
      { header: "Amount ($)", key: "amount", width: 15 },
      { header: "Type", key: "type", width: 10 },
    ];

    expenses.forEach((exp) => {
      worksheet.addRow({
        date: exp.date.toISOString().slice(0, 10),
        description: exp.description,
        category: exp.category,
        amount: exp.amount,
        type: exp.type,
      });
    });

    // Style the header row
    worksheet.getRow(1).font = { bold: true };

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=" + `expense_report_${new Date().toISOString().slice(0, 10)}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};