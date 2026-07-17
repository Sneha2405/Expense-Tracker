import express from "express";
import {
  getIncomes,
  addIncome,
  updateIncome,
  deleteIncome,
  getIncomeOverview,
  downloadExcel,
} from "../controllers/incomeController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware globally to all income routes
router.use(protect);

router.get("/get", getIncomes);
router.post("/add", addIncome);
router.put("/update/:id", updateIncome);
router.delete("/delete/:id", deleteIncome);
router.get("/overview", getIncomeOverview);
router.get("/downloadexcel", downloadExcel);

export default router;
