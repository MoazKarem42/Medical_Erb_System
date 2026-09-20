const cloudinary = require("../config/cloudinary");
const Expense = require("../models/expense.model");

/**
 * Populate standard references for Expense query
 * @param {import("mongoose").Query} query
 * @returns {import("mongoose").Query}
 */
const populateExpense = (query) =>
  query
    .populate("branch", "name phone address")
    .populate("createdBy", "name email role");

/**
 * Build filter object for Expense queries
 * @param {Object} query
 * @returns {Object}
 */
const buildExpenseFilter = (query) => {
  const filter = {};

  if (query.clinicId) {
    filter.clinicId = query.clinicId;
  }

  if (query.branch) {
    filter.branch = query.branch;
  }

  if (query.category) {
    filter.category = { $regex: `^${query.category.trim()}$`, $options: "i" };
  }

  if (query.paymentMethod) {
    filter.paymentMethod = {
      $regex: `^${query.paymentMethod.trim()}$`,
      $options: "i",
    };
  }

  // Date filtering
  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  } else if (query.date) {
    const d = new Date(query.date);
    const startOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0),
    );
    const endOfDay = new Date(
      Date.UTC(
        d.getUTCFullYear(),
        d.getUTCMonth(),
        d.getUTCDate(),
        23,
        59,
        59,
        999,
      ),
    );
    filter.date = { $gte: startOfDay, $lte: endOfDay };
  }

  // Amount filtering
  if (query.minAmount || query.maxAmount) {
    filter.amount = {};
    if (query.minAmount) filter.amount.$gte = Number(query.minAmount);
    if (query.maxAmount) filter.amount.$lte = Number(query.maxAmount);
  }

  // Search keyword across multiple fields
  if (query.search) {
    const searchRegex = { $regex: query.search.trim(), $options: "i" };
    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { receiptNumber: searchRegex },
      { category: searchRegex },
    ];
  }

  return filter;
};

/**
 * Upload receipt image to Cloudinary
 * @param {Express.Multer.File} file
 * @returns {Promise<{url: string, publicId: string}>}
 */
const uploadReceiptToCloudinary = async (file) => {
  const uploadResult = await cloudinary.uploader.upload(file.path, {
    folder: "clinics-erb/expenses",
    resource_type: "image",
  });

  return {
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  };
};

/**
 * Delete receipt image from Cloudinary
 * @param {string} publicId
 * @returns {Promise<void>}
 */
const deleteReceiptFromCloudinary = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (err) {
    console.error("Cloudinary receipt deletion error:", err.message);
  }
};

/**
 * Calculate aggregate summary of expenses matching filter
 * @param {Object} filter
 * @returns {Promise<Object>}
 */
const aggregateExpenseSummary = async (filter = {}) => {
  const [totals, byCategory, byPaymentMethod] = await Promise.all([
    Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]),
    Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$paymentMethod",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]),
  ]);

  return {
    totalAmount: totals[0]?.totalAmount ? Number(totals[0].totalAmount.toFixed(2)) : 0,
    totalCount: totals[0]?.count || 0,
    byCategory: byCategory.map((item) => ({
      category: item._id,
      totalAmount: Number(item.totalAmount.toFixed(2)),
      count: item.count,
    })),
    byPaymentMethod: byPaymentMethod.map((item) => ({
      paymentMethod: item._id,
      totalAmount: Number(item.totalAmount.toFixed(2)),
      count: item.count,
    })),
  };
};

module.exports = {
  populateExpense,
  buildExpenseFilter,
  uploadReceiptToCloudinary,
  deleteReceiptFromCloudinary,
  aggregateExpenseSummary,
};
