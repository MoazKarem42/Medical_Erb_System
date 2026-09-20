const Expense = require("../models/expense.model");
const Branch = require("../models/branch.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  populateExpense,
  buildExpenseFilter,
  uploadReceiptToCloudinary,
  deleteReceiptFromCloudinary,
  aggregateExpenseSummary,
} = require("../helpers/expense.helper");
const { deleteCachePattern } = require("../utils/cache");

//================== CREATE EXPENSE SERVICE

const createExpenseService = async (req) => {
  const data = { ...req.body };

  // Validate branch existence
  const branch = await Branch.findById(data.branch).select("_id").lean();
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  // Handle receipt image upload if present
  if (req.file) {
    const uploadedImage = await uploadReceiptToCloudinary(req.file);
    data.receiptImage = uploadedImage;
  }

  if (typeof data.amount !== "undefined") {
    data.amount = Number(data.amount);
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newExpense = new Expense(data);
  await newExpense.save();

  deleteCachePattern("dashboard:");
  return await getExpenseByIdService(newExpense._id, data.clinicId);
};

//================== GET ALL EXPENSES SERVICE

const getAllExpensesService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = buildExpenseFilter(query);
  filter.clinicId = query.clinicId;

  const [expenses, total] = await Promise.all([
    populateExpense(
      Expense.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ).lean(),
    Expense.countDocuments(filter),
  ]);

  return { expenses, meta: buildMeta({ page, limit, total }) };
};

//================== GET EXPENSE BY ID SERVICE

const getExpenseByIdService = async (id, clinicId) => {
  const expense = await populateExpense(
    Expense.findOne({ _id: id, clinicId }),
  ).lean();

  if (!expense) {
    throw appError.createError(FAIL, "Expense not found", 404);
  }

  return expense;
};

//================== UPDATE EXPENSE SERVICE

const updateExpenseService = async (id, req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  const existingExpense = await Expense.findOne({ _id: id, clinicId });
  if (!existingExpense) {
    throw appError.createError(FAIL, "Expense not found", 404);
  }

  if (data.branch) {
    const branch = await Branch.findById(data.branch);
    if (!branch) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (typeof data.amount !== "undefined") {
    data.amount = Number(data.amount);
  }

  // Handle new receipt image upload and cleanup old image
  if (req.file) {
    const uploadedImage = await uploadReceiptToCloudinary(req.file);
    if (existingExpense.receiptImage && existingExpense.receiptImage.publicId) {
      await deleteReceiptFromCloudinary(existingExpense.receiptImage.publicId);
    }
    data.receiptImage = uploadedImage;
  }

  const updatedExpense = await populateExpense(
    Expense.findOneAndUpdate({ _id: id, clinicId }, data, { new: true, runValidators: true }),
  );

  deleteCachePattern("dashboard:");
  return updatedExpense;
};

//================== DELETE EXPENSE SERVICE (Hard Delete)

const deleteExpenseService = async (id, clinicId) => {
  const deletedExpense = await Expense.findOneAndDelete({ _id: id, clinicId });

  if (!deletedExpense) {
    throw appError.createError(FAIL, "Expense not found", 404);
  }

  // Delete image from Cloudinary if existing
  if (deletedExpense.receiptImage && deletedExpense.receiptImage.publicId) {
    await deleteReceiptFromCloudinary(deletedExpense.receiptImage.publicId);
  }

  deleteCachePattern("dashboard:");
  return deletedExpense;
};

//================== GET EXPENSE SUMMARY SERVICE

const getExpenseSummaryService = async (query) => {
  const filter = buildExpenseFilter(query);
  filter.clinicId = query.clinicId;
  return await aggregateExpenseSummary(filter);
};

module.exports = {
  createExpenseService,
  getAllExpensesService,
  getExpenseByIdService,
  updateExpenseService,
  deleteExpenseService,
  getExpenseSummaryService,
};
