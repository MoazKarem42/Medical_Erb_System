const Payment = require("../models/payment.model");
const Invoice = require("../models/invoice.model");

/**
 * Populate standard references for Payment query
 * @param {import("mongoose").Query} query
 * @returns {import("mongoose").Query}
 */
const populatePayment = (query) =>
  query
    .populate(
      "invoice",
      "invoiceNumber price discount total paidAmount remainingAmount status issueDate",
    )
    .populate("patient", "name phone email gender")
    .populate("createdBy", "name email role");

/**
 * Build filter object for getAll query
 * @param {Object} query
 * @returns {Object}
 */
const buildPaymentFilter = (query) => {
  const filter = {};

  if (query.invoice) filter.invoice = query.invoice;
  if (query.patient) filter.patient = query.patient;
  if (query.paymentMethod) filter.paymentMethod = query.paymentMethod;

  if (query.startDate || query.endDate) {
    filter.paymentDate = {};
    if (query.startDate) {
      filter.paymentDate.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      filter.paymentDate.$lte = end;
    }
  }

  return filter;
};

/**
 * Recalculate and synchronize invoice paidAmount, remainingAmount, and status based on all its payments
 * @param {string|import("mongoose").Types.ObjectId} invoiceId
 * @returns {Promise<import("../models/invoice.model")|null>}
 */
const syncInvoicePaymentStatus = async (invoiceId) => {
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) return null;

  const payments = await Payment.aggregate([
    { $match: { invoice: invoice._id } },
    { $group: { _id: null, totalPaid: { $sum: "$amount" } } },
  ]);

  const totalPaid =
    payments.length > 0 ? Number(payments[0].totalPaid.toFixed(2)) : 0;

  invoice.paidAmount = totalPaid;
  invoice.remainingAmount = Number(
    Math.max(0, invoice.total - totalPaid).toFixed(2),
  );

  if (invoice.remainingAmount === 0 && invoice.total >= 0) {
    invoice.status = "paid";
  } else if (totalPaid > 0 && invoice.remainingAmount > 0) {
    invoice.status = "partially_paid";
  } else {
    invoice.status = "unpaid";
  }

  await invoice.save();
  return invoice;
};

module.exports = {
  populatePayment,
  buildPaymentFilter,
  syncInvoicePaymentStatus,
};
