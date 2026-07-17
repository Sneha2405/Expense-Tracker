import React, { useState } from "react";
import { Save, X, Edit, Trash2 } from "lucide-react";
import { colorClasses } from "../assets/color";
import { transactionItemStyles } from "../assets/dummyStyles";

const TransactionItem = ({
  transaction,
  isEditing,
  editForm,
  setEditForm,
  onSave,
  onCancel,
  onDelete,
  type = "expense",
  categoryIcons,
  setEditingId,
  amountClass = "font-bold truncate block text-right",
  iconClass = "p-3 rounded-xl flex-shrink-0",
}) => {
  const [errors, setErrors] = useState({ description: "", amount: "" });

  const classes = colorClasses[type] || colorClasses.expense;
  const sign = type === "income" ? "+" : "-";

  const validate = () => {
    const nextErrors = { description: "", amount: "" };
    const desc = String(editForm.description ?? "").trim();
    const amtRaw = editForm.amount;
    const amt = amtRaw === "" || amtRaw === null || amtRaw === undefined ? "" : String(amtRaw).trim();

    if (!desc) {
      nextErrors.description = "Description is required.";
    }

    if (amt === "") {
      nextErrors.amount = "Amount is required.";
    } else if (Number(amt) <= 0) {
      nextErrors.amount = "Amount must be greater than 0.";
    }

    setErrors(nextErrors);
    return !nextErrors.description && !nextErrors.amount;
  };

  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (validate()) {
      setErrors({ description: "", amount: "" });
      onSave();
    }
  };

  // Get corresponding category icon
  const IconComponent = categoryIcons?.[transaction.category] || categoryIcons?.Other || null;

  return (
    <div className={transactionItemStyles.container(isEditing, classes)}>
      <div className={transactionItemStyles.mainContainer}>
        {/* Category Icon */}
        <div className={transactionItemStyles.iconContainer(iconClass, classes)}>
          {IconComponent}
        </div>

        {/* Content */}
        <div className={transactionItemStyles.contentContainer}>
          {isEditing ? (
            <div>
              <input
                type="text"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className={transactionItemStyles.input(!!errors.description, classes)}
                placeholder="Description"
                required
              />
              {errors.description && (
                <p className={transactionItemStyles.errorText}>
                  {errors.description}
                </p>
              )}
            </div>
          ) : (
            <>
              <p className={transactionItemStyles.description}>
                {transaction.description}
              </p>
              <p className={transactionItemStyles.details}>
                {transaction.category} • {new Date(transaction.date).toLocaleDateString()}
              </p>
            </>
          )}
        </div>
      </div>

      <div className={transactionItemStyles.actionsContainer}>
        {/* Amount */}
        <div className={transactionItemStyles.amountContainer}>
          {isEditing ? (
            <div className="w-full flex flex-col items-end">
              <input
                type="number"
                value={editForm.amount}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, amount: e.target.value }))
                }
                className={transactionItemStyles.amountInput(!!errors.amount, classes)}
                placeholder="0.00"
                required
              />
              {errors.amount && (
                <p
                  id={`amt-error-${transaction.id}`}
                  className={transactionItemStyles.errorText}
                >
                  {errors.amount}
                </p>
              )}
            </div>
          ) : (
            <span className={transactionItemStyles.amountText(amountClass, classes)}>
              {sign}${Number(transaction.amount).toLocaleString("en-US", {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              })}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className={transactionItemStyles.buttonsContainer}>
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleSaveClick}
                className={transactionItemStyles.saveButton(classes)}
                title="Save"
              >
                <Save size={16} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setErrors({ description: "", amount: "" });
                  onCancel();
                }}
                className={transactionItemStyles.cancelButton}
                title="Cancel"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditForm({
                    description: transaction.description ?? "",
                    amount: transaction.amount ?? "",
                    category: transaction.category ?? "",
                    date: transaction.date ?? "",
                    type: transaction.type ?? "expense",
                  });
                  setErrors({ description: "", amount: "" });
                  setEditingId(transaction.id);
                }}
                className={transactionItemStyles.editButton(classes)}
                title="Edit"
              >
                <Edit size={16} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(transaction.id);
                }}
                className={transactionItemStyles.deleteButton(classes)}
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionItem;
