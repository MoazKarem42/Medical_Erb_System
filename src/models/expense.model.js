const { Schema, model } = require("mongoose");

const expenseSchema = new Schema(
  {
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    title: {
      type: String,
      required: [true, "Expense Title Is Required"],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: [
          "rent",
          "electricity",
          "water",
          "internet",
          "medical_supplies",
          "maintenance",
          "salaries",
          "marketing",
          "equipment",
          "other",
        ],
        message: "{VALUE} Is Not A Valid Expense Category",
      },
      required: [true, "Category Is Required"],
      default: "other",
    },
    amount: {
      type: Number,
      required: [true, "Amount Is Required"],
      min: [0.01, "Amount Must Be Greater Than 0"],
    },
    date: {
      type: Date,
      required: [true, "Expense Date Is Required"],
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ["cash", "card", "bank_transfer", "other"],
        message: "{VALUE} Is Not A Valid Payment Method",
      },
      default: "cash",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    // رقم الإيصال (نص/رقم مرجعي)، مش رابط ملف — زي حقل "رقم الإيصال" في الفورم
    receiptNumber: {
      type: String,
      trim: true,
      default: "",
    },
    supplier: {
      type: String,
      trim: true,
      default: "",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

expenseSchema.index({ date: 1 });
expenseSchema.index({ category: 1 });
expenseSchema.index({ branch: 1 });
expenseSchema.index({ branch: 1, date: 1 });
expenseSchema.index({ category: 1, date: 1 });

const Expense = model("Expense", expenseSchema);
module.exports = Expense;
