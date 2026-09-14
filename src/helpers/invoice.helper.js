const Invoice = require("../models/invoice.model");


const populateInvoice = (query) =>
  query
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("service", "name category price duration")
    .populate("createdBy", "name email role");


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


const generateInvoiceNumber = async () => {
  const count = await Invoice.countDocuments();//10
  const nextNumber = count + 1;
  // return `INV-${String(nextNumber).padStart(3, "0")}`;
  return `INV-${String(Math.ceil(Math.random() * 999)).padStart(3, "0")}`;
};

module.exports = {
  populateInvoice,
  calculateInvoiceTotals,
  generateInvoiceNumber,
};
