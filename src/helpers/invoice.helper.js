const Invoice = require("../models/invoice.model");

/**
 * Populate standard references for Invoice query
 * @param {import("mongoose").Query} query
 * @returns {import("mongoose").Query}
 */
const populateInvoice = (query) =>
  query
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("service", "name category price duration")
    .populate("createdBy", "name email role");

/**
 * Calculate invoice total, remaining amount, and status
 * @param {Object} params
 * @param {number} params.price
 * @param {number} [params.discount=0]
 * @param {number} [params.paidAmount=0]
 * @returns {{ price: number, discount: number, total: number, paidAmount: number, remainingAmount: number, status: string }}
 */
const calculateInvoiceTotals = ({ price = 0, discount = 0, paidAmount = 0 }) => {
  const p = Number(price) || 0;
  const d = Number(discount) || 0;
  const total = Number(Math.max(0, p - d).toFixed(2));
  const paid = Number(paidAmount) || 0;
  const remainingAmount = Number(Math.max(0, total - paid).toFixed(2));

  let status = "unpaid";
  if (total === 0 || (paid >= total && total > 0)) {
    status = "paid";
  } else if (paid > 0 && remainingAmount > 0) {
    status = "partially_paid";
  }

  return {
    price: p,
    discount: d,
    total,
    paidAmount: paid,
    remainingAmount,
    status,
  };
};

/**
 * Generate sequential invoice number (e.g., INV-001)
 * @returns {Promise<string>}
 */
const generateInvoiceNumber = async () => {
  const count = await Invoice.countDocuments();
  const nextNumber = count + 1;
  return `INV-${String(nextNumber).padStart(3, "0")}`;
};

module.exports = {
  populateInvoice,
  calculateInvoiceTotals,
  generateInvoiceNumber,
};
