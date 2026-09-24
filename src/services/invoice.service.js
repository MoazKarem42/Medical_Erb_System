const Invoice = require("../models/invoice.model");
const Patient = require("../models/patient.model");
const Doctor = require("../models/doctor.model");
const Branch = require("../models/branch.model");
const Appointment = require("../models/appointment.model");
const Service = require("../models/service.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  populateInvoice,
  calculateInvoiceTotals,
  generateInvoiceNumber,
} = require("../helpers/invoice.helper");
const { deleteCachePattern } = require("../utils/cache");
const { createNotification } = require("../helpers/notification.helper");

//================== CREATE INVOICE SERVICE

const createInvoiceService = async (req) => {
  const data = { ...req.body };

  // Parallel validations
  const [patient, doctor, branch, appointment, service] = await Promise.all([
    Patient.findById(data.patient).select("_id").lean(),
    data.doctor
      ? Doctor.findOne({ _id: data.doctor, isActive: { $ne: false } }).select("_id").lean()
      : Promise.resolve(true),
    Branch.findById(data.branch).select("_id").lean(),
    data.appointment
      ? Appointment.findById(data.appointment).select("_id").lean()
      : Promise.resolve(true),
    Service.findById(data.service).select("price").lean(),
  ]);

  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  if (data.doctor && !doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }

  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  if (data.appointment && !appointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  if (!service) {
    throw appError.createError(FAIL, "Service not found", 404);
  }

  if (typeof data.price === "undefined" || data.price === null) {
    data.price = service.price;
  }

  const totals = calculateInvoiceTotals({
    price: data.price,
    discount: data.discount,
    paidAmount: data.paidAmount,
  });

  data.price = totals.price;
  data.discount = totals.discount;
  data.total = totals.total;
  data.paidAmount = totals.paidAmount;
  data.remainingAmount = totals.remainingAmount;
  data.status = data.status || totals.status;

  data.invoiceNumber = await generateInvoiceNumber(data.clinicId);

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newInvoice = new Invoice(data);
  await newInvoice.save();

  deleteCachePattern("dashboard:");

  await createNotification({
    branch: newInvoice.branch,
    clinicId: newInvoice.clinicId,
    type: "invoice_created",
    title: "New Invoice Generated",
    message: `Invoice #${newInvoice.invoiceNumber} created with total ${newInvoice.total}`,
    relatedId: newInvoice._id,
    relatedModel: "Invoice",
    createdBy: req.user?._id || req.user?.id || null,
  });

  return await getInvoiceByIdService(newInvoice._id, data.clinicId);
};

//================== GET ALL INVOICES SERVICE

const getAllInvoicesService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (query.patient) filter.patient = query.patient;
  if (query.doctor) filter.doctor = query.doctor;
  if (query.branch) filter.branch = query.branch;
  if (query.service) filter.service = query.service;
  if (query.status) filter.status = query.status;

  if (query.search) {
    filter.invoiceNumber = { $regex: query.search, $options: "i" };
  }

  const [invoices, total] = await Promise.all([
    populateInvoice(
      Invoice.find(filter)
        .sort({ issueDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ).lean(),
    Invoice.countDocuments(filter),
  ]);

  return { invoices, meta: buildMeta({ page, limit, total }) };
};

//================== GET INVOICE BY ID SERVICE

const getInvoiceByIdService = async (id, clinicId) => {
  const invoice = await populateInvoice(
    Invoice.findOne({ _id: id, clinicId }),
  ).lean();

  if (!invoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  return invoice;
};

//================== UPDATE INVOICE SERVICE

const updateInvoiceService = async (id, req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  const existingInvoice = await Invoice.findOne({ _id: id, clinicId });
  if (!existingInvoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  const [patient, doctor, branch, appointment, service] = await Promise.all([
    data.patient ? Patient.findById(data.patient).select("_id").lean() : Promise.resolve(true),
    data.doctor
      ? Doctor.findOne({ _id: data.doctor, isActive: { $ne: false } }).select("_id").lean()
      : Promise.resolve(true),
    data.branch ? Branch.findById(data.branch).select("_id").lean() : Promise.resolve(true),
    data.appointment
      ? Appointment.findById(data.appointment).select("_id").lean()
      : Promise.resolve(true),
    data.service ? Service.findById(data.service).select("_id").lean() : Promise.resolve(true),
  ]);

  if (data.patient && !patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }
  if (data.doctor && !doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }
  if (data.branch && !branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }
  if (data.appointment && !appointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }
  if (data.service && !service) {
    throw appError.createError(FAIL, "Service not found", 404);
  }

  const recalculationNeeded =
    typeof data.price !== "undefined" ||
    typeof data.discount !== "undefined" ||
    typeof data.paidAmount !== "undefined";

  if (recalculationNeeded) {
    const totals = calculateInvoiceTotals({
      price:
        typeof data.price !== "undefined"
          ? data.price
          : existingInvoice.price,
      discount:
        typeof data.discount !== "undefined"
          ? data.discount
          : existingInvoice.discount,
      paidAmount:
        typeof data.paidAmount !== "undefined"
          ? data.paidAmount
          : existingInvoice.paidAmount,
    });

    data.price = totals.price;
    data.discount = totals.discount;
    data.total = totals.total;
    data.paidAmount = totals.paidAmount;
    data.remainingAmount = totals.remainingAmount;
    if (!data.status) {
      data.status = totals.status;
    }
  }

  delete data.invoiceNumber;

  const updatedInvoice = await populateInvoice(
    Invoice.findOneAndUpdate({ _id: id, clinicId }, data, { new: true, runValidators: true }),
  );

  deleteCachePattern("dashboard:");
  return updatedInvoice;
};

//================== DELETE INVOICE SERVICE (Hard Delete)

const deleteInvoiceService = async (id, clinicId) => {
  const deletedInvoice = await Invoice.findOneAndDelete({ _id: id, clinicId });

  if (!deletedInvoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  deleteCachePattern("dashboard:");
  return deletedInvoice;
};

module.exports = {
  createInvoiceService,
  getAllInvoicesService,
  getInvoiceByIdService,
  updateInvoiceService,
  deleteInvoiceService,
};
