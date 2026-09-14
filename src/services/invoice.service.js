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

//================== CREATE INVOICE SERVICE

const createInvoiceService = async (req) => {
  const data = { ...req.body };

  const patient = await Patient.findById(data.patient);
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  if (data.doctor) {
    const doctor = await Doctor.findOne({
      _id: data.doctor,
      isActive: { $ne: false },
    });
    if (!doctor) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  const branch = await Branch.findOne({
    _id: data.branch,
  });
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  if (data.appointment) {
    const appointment = await Appointment.findById(data.appointment);
    if (!appointment) {
      throw appError.createError(FAIL, "Appointment not found", 404);
    }
  }

  const service = await Service.findById(data.service);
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

  data.invoiceNumber = await generateInvoiceNumber();
  console.log(data.invoiceNumber , 'invvvvvv')

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newInvoice = new Invoice(data);
  await newInvoice.save();

  return await getInvoiceByIdService(newInvoice._id);
};

//================== GET ALL INVOICES SERVICE

const getAllInvoicesService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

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
    ),
    Invoice.countDocuments(filter),
  ]);

  return { invoices, meta: buildMeta({ page, limit, total }) };
};

//================== GET INVOICE BY ID SERVICE

const getInvoiceByIdService = async (id) => {
  const invoice = await populateInvoice(Invoice.findById(id));

  if (!invoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  return invoice;
};

//================== UPDATE INVOICE SERVICE

const updateInvoiceService = async (id, req) => {
  const data = { ...req.body };

  const existingInvoice = await Invoice.findById(id);
  if (!existingInvoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  if (data.patient) {
    const patient = await Patient.findById(data.patient);
    if (!patient) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
  }

  if (data.doctor) {
    const doctor = await Doctor.findOne({
      _id: data.doctor,
      isActive: { $ne: false },
    });
    if (!doctor) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  if (data.branch) {
    const branch = await Branch.findOne({
      _id: data.branch,
    });
    if (!branch) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.appointment) {
    const appointment = await Appointment.findById(data.appointment);
    if (!appointment) {
      throw appError.createError(FAIL, "Appointment not found", 404);
    }
  }

  if (data.service) {
    const service = await Service.findById(data.service);
    if (!service) {
      throw appError.createError(FAIL, "Service not found", 404);
    }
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
    Invoice.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  );

  return updatedInvoice;
};

//================== DELETE INVOICE SERVICE (Hard Delete)

const deleteInvoiceService = async (id) => {
  const deletedInvoice = await Invoice.findByIdAndDelete(id);

  if (!deletedInvoice) {
    throw appError.createError(FAIL, "Invoice not found", 404);
  }

  return deletedInvoice;
};

module.exports = {
  createInvoiceService,
  getAllInvoicesService,
  getInvoiceByIdService,
  updateInvoiceService,
  deleteInvoiceService,
};
