const { Schema, model } = require("mongoose");

const expenseSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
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
      trim: true,
      default: "other",
    },
    amount: {
      type: Number,
      required: [true, "Amount Is Required"],
      min: [0.01, "Amount Must Be Greater Than 0"],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "cash",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    receiptNumber: {
      type: String,
      trim: true,
      default: "",
    },
    receiptImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

expenseSchema.index({ clinicId: 1, branch: 1 });
expenseSchema.index({ clinicId: 1, category: 1 });
expenseSchema.index({ clinicId: 1, date: -1 });
expenseSchema.index({ clinicId: 1, branch: 1, date: -1 });

const Expense = model("Expense", expenseSchema);
module.exports = Expense;