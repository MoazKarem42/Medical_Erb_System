const Payment = require("../models/payment.model");
const Invoice = require("../models/invoice.model");
const Patient = require("../models/patient.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  populatePayment,
  buildPaymentFilter,
  syncInvoicePaymentStatus,
} = require("../helpers/payment.helper");
const { deleteCachePattern } = require("../utils/cache");
const { createNotification } = require("../helpers/notification.helper");

//================== CREATE PAYMENT SERVICE

const createPaymentService = async (req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  const invoice = await Invoice.findOne({ _id: data.invoice, clinicId });
  if (!invoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  // Ensure invoice is not already fully paid
  if (invoice.status === "paid" || invoice.remainingAmount <= 0) {
    throw appError.createError(FAIL, "Invoice is already fully paid", 400);
  }

  // Ensure payment amount does not exceed invoice remaining amount
  if (Number(data.amount) > invoice.remainingAmount) {
    throw appError.createError(
      FAIL,
      `Payment amount (${data.amount}) cannot exceed invoice remaining amount (${invoice.remainingAmount})`,
      400,
    );
  }

  // If patient not explicitly provided, derive from invoice
  if (!data.patient) {
    data.patient = invoice.patient;
  } else {
    const patient = await Patient.findById(data.patient);
    if (!patient) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
    if (String(patient._id) !== String(invoice.patient)) {
      throw appError.createError(
        FAIL,
        "Provided patient does not match the invoice patient",
        400,
      );
    }
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newPayment = new Payment(data);
  await newPayment.save();

  // Sync invoice paidAmount, remainingAmount and status
  await syncInvoicePaymentStatus(invoice._id);

  deleteCachePattern("dashboard:");

  await createNotification({
    branch: invoice.branch,
    clinicId: invoice.clinicId || clinicId,
    type: "payment_received",
    title: "Payment Received",
    message: `Payment of ${newPayment.amount} received for invoice #${invoice.invoiceNumber}`,
    relatedId: newPayment._id,
    relatedModel: "Payment",
    createdBy: req.user?._id || req.user?.id || null,
  });

  return await getPaymentByIdService(newPayment._id, clinicId);
};

//================== GET ALL PAYMENTS SERVICE

const getAllPaymentsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = buildPaymentFilter(query);
  filter.clinicId = query.clinicId;

  const [payments, total] = await Promise.all([
    populatePayment(
      Payment.find(filter)
        .sort({ paymentDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ).lean(),
    Payment.countDocuments(filter),
  ]);

  return { payments, meta: buildMeta({ page, limit, total }) };
};

//================== GET PAYMENT BY ID SERVICE

const getPaymentByIdService = async (id, clinicId) => {
  const payment = await populatePayment(
    Payment.findOne({ _id: id, clinicId }),
  ).lean();

  if (!payment) {
    throw appError.createError(FAIL, "Payment not found", 404);
  }

  return payment;
};

//================== UPDATE PAYMENT SERVICE

const updatePaymentService = async (id, req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  const existingPayment = await Payment.findOne({ _id: id, clinicId });
  if (!existingPayment) {
    throw appError.createError(FAIL, "Payment not found", 404);
  }

  const targetInvoiceId = data.invoice || existingPayment.invoice;
  const invoice = await Invoice.findById(targetInvoiceId);
  if (!invoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  if (data.patient) {
    const patient = await Patient.findById(data.patient);
    if (!patient) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
    if (String(patient._id) !== String(invoice.patient)) {
      throw appError.createError(
        FAIL,
        "Provided patient does not match the invoice patient",
        400,
      );
    }
  }

  // Validate amount update against invoice remaining balance
  if (
    typeof data.amount !== "undefined" ||
    (data.invoice && String(data.invoice) !== String(existingPayment.invoice))
  ) {
    const otherPayments = await Payment.aggregate([
      {
        $match: {
          invoice: invoice._id,
          _id: { $ne: existingPayment._id },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const alreadyPaidByOthers = otherPayments[0]?.total || 0;
    const maxAllowed = Number((invoice.total - alreadyPaidByOthers).toFixed(2));
    const newAmount =
      typeof data.amount !== "undefined"
        ? Number(data.amount)
        : existingPayment.amount;

    if (newAmount > maxAllowed) {
      throw appError.createError(
        FAIL,
        `Payment amount (${newAmount}) exceeds invoice maximum payable amount (${maxAllowed})`,
        400,
      );
    }
  }

  const updatedPayment = await populatePayment(
    Payment.findOneAndUpdate({ _id: id, clinicId }, data, { new: true, runValidators: true }),
  );

  // Sync affected invoice(s)
  await syncInvoicePaymentStatus(existingPayment.invoice);
  if (data.invoice && String(data.invoice) !== String(existingPayment.invoice)) {
    await syncInvoicePaymentStatus(data.invoice);
  }

  deleteCachePattern("dashboard:");
  return updatedPayment;
};

//================== DELETE PAYMENT SERVICE (Hard Delete)

const deletePaymentService = async (id, clinicId) => {
  const deletedPayment = await Payment.findOneAndDelete({ _id: id, clinicId });

  if (!deletedPayment) {
    throw appError.createError(FAIL, "Payment not found", 404);
  }

  // Sync invoice after payment deletion
  await syncInvoicePaymentStatus(deletedPayment.invoice);

  deleteCachePattern("dashboard:");
  return deletedPayment;
};

module.exports = {
  createPaymentService,
  getAllPaymentsService,
  getPaymentByIdService,
  updatePaymentService,
  deletePaymentService,
};
