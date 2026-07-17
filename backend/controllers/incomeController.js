import Income from "../models/incomeModel.js";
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

// @desc    Get all incomes for user
// @route   GET /api/income/get
// @access  Private
export const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json({ success: true, count: incomes.length, data: incomes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a new income
// @route   POST /api/income/add
// @access  Private
export const addIncome = async (req, res) => {
  const { description, amount, category, date } = req.body;

  try {
    if (!description || amount == null || !category || !date) {
      return res.status(400).json({ success: false, message: "Please fill in all fields" });
    }

    const income = await Income.create({
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
      userId: req.user.id,
    });

    res.status(201).json({ success: true, data: income });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update an income
// @route   PUT /api/income/update/:id
// @access  Private
export const updateIncome = async (req, res) => {
  const { id } = req.params;
  const { description, amount, category, date } = req.body;

  try {
    const income = await Income.findById(id);

    if (!income) {
      return res.status(404).json({ success: false, message: "Income not found" });
    }

    if (income.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: "Not authorized to update this record" });
    }

    if (description) income.description = description;
    if (amount != null) income.amount = Number(amount);
    if (category) income.category = category;
    if (date) income.date = new Date(date);

    const updatedIncome = await income.save();
    res.status(200).json({ success: true, data: updatedIncome });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete an income
// @route   DELETE /api/income/delete/:id
// @access  Private
export const deleteIncome = async (req, res) => {
  const { id } = req.params;

  try {
    const income = await Income.findById(id);

    if (!income) {
      return res.status(404).json({ success: false, message: "Income not found" });
    }

    if (income.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: "Not authorized to delete this record" });
    }

    await income.deleteOne();
    res.status(200).json({ success: true, message: "Income deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get income overview statistics
// @route   GET /api/income/overview
// @access  Private
export const getIncomeOverview = async (req, res) => {
  const { range = "monthly" } = req.query;

  try {
    const dateFilter = getDateFilter(range);

    const incomes = await Income.find({
      userId: req.user.id,
      date: dateFilter,
    }).sort({ date: -1 });

    const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
    const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
    const numberOfTransactions = incomes.length;
    const recentTransactions = incomes.slice(0, 9);

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        averageIncome,
        numberOfTransactions,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download income details in Excel
// @route   GET /api/income/downloadexcel
// @access  Private
export const downloadExcel = async (req, res) => {
  try {
    const incomes = await Income.find({ userId: req.user.id }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Incomes");

    worksheet.columns = [
      { header: "Date", key: "date", width: 15 },
      { header: "Description", key: "description", width: 25 },
      { header: "Category", key: "category", width: 20 },
      { header: "Amount ($)", key: "amount", width: 15 },
      { header: "Type", key: "type", width: 10 },
    ];

    incomes.forEach((inc) => {
      worksheet.addRow({
        date: inc.date.toISOString().slice(0, 10),
        description: inc.description,
        category: inc.category,
        amount: inc.amount,
        type: inc.type,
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
      "attachment; filename=" + `income_report_${new Date().toISOString().slice(0, 10)}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};