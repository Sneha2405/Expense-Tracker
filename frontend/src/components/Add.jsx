import React from "react";
import { X } from "lucide-react";
import { modalStyles } from "../assets/dummyStyles";

const AddTransactionModal = ({
  showModal,
  setShowModal,
  newTransaction,
  setNewTransaction,
  handleAddTransaction,
  type = "both",
  title = "Add New Transaction",
  buttonText = "Add Transaction",
  categories = [
    "Food",
    "Housing",
    "Transport",
    "Shopping",
    "Entertainment",
    "Utilities",
    "Healthcare",
    "Salary",
    "Freelance",
    "Investment",
    "Bonus",
    "Other",
  ],
  color = "teal",
  loading = false,
}) => {
  if (!showModal) return null;

  // Get current date in YYYY-MM-DD format
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentDate = today.toISOString().split("T")[0];
  const minDate = `${currentYear}-01-01`;

  const colorClass = modalStyles.colorClasses[color] || modalStyles.colorClasses.teal;

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAddTransaction();
  };

  const handleTypeChange = (selectedType) => {
    // Automatically select a sensible category default when type changes
    const defaultCategory = selectedType === "income" ? "Salary" : "Food";
    setNewTransaction((prev) => ({
      ...prev,
      type: selectedType,
      category: defaultCategory,
    }));
  };

  // Determine categories to show based on selected type
  const currentCategories =
    type === "both"
      ? newTransaction.type === "income"
        ? ["Salary", "Freelance", "Investment", "Bonus", "Other"]
        : ["Food", "Housing", "Transport", "Shopping", "Entertainment", "Utilities", "Healthcare", "Other"]
      : categories;

  return (
    <div className={modalStyles.overlay}>
      <div className={modalStyles.modalContainer}>
        {/* Header */}
        <div className={modalStyles.modalHeader}>
          <h3 className={modalStyles.modalTitle}>{title}</h3>
          <button
            onClick={() => setShowModal(false)}
            className={modalStyles.closeButton}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={modalStyles.form}>
          {/* Type Toggle (Income / Expense) */}
          {type === "both" && (
            <div>
              <label className={modalStyles.label}>Transaction Type</label>
              <div className={modalStyles.typeButtonContainer}>
                <button
                  type="button"
                  className={modalStyles.typeButton(
                    newTransaction.type === "income",
                    modalStyles.colorClasses.teal.typeButtonSelected
                  )}
                  onClick={() => handleTypeChange("income")}
                  disabled={loading}
                >
                  Income
                </button>
                <button
                  type="button"
                  className={modalStyles.typeButton(
                    newTransaction.type === "expense",
                    modalStyles.colorClasses.orange.typeButtonSelected
                  )}
                  onClick={() => handleTypeChange("expense")}
                  disabled={loading}
                >
                  Expense
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label htmlFor="description" className={modalStyles.label}>
              Description
            </label>
            <input
              type="text"
              id="description"
              value={newTransaction.description}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, description: e.target.value }))
              }
              className={modalStyles.input(colorClass.ring)}
              placeholder="e.g. Weekly Groceries"
              required
              disabled={loading}
            />
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="amount" className={modalStyles.label}>
              Amount ($)
            </label>
            <input
              type="number"
              id="amount"
              min="0.01"
              step="0.01"
              value={newTransaction.amount}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, amount: e.target.value }))
              }
              className={modalStyles.input(colorClass.ring)}
              placeholder="0.00"
              required
              disabled={loading}
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className={modalStyles.label}>
              Category
            </label>
            <select
              id="category"
              value={newTransaction.category}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, category: e.target.value }))
              }
              className={modalStyles.input(colorClass.ring)}
              disabled={loading}
            >
              {currentCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label htmlFor="date" className={modalStyles.label}>
              Date
            </label>
            <input
              type="date"
              id="date"
              min={minDate}
              max={currentDate}
              value={newTransaction.date}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, date: e.target.value }))
              }
              className={modalStyles.input(colorClass.ring)}
              required
              disabled={loading}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={modalStyles.submitButton(colorClass.button)}
          >
            {loading ? "Adding..." : buttonText}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTransactionModal;
