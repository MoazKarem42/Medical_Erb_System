const Patient = require("../models/patient.model");
const Invoice = require("../models/invoice.model");
const Payment = require("../models/payment.model");
const Branch = require("../models/branch.model");
const cloudinary = require("../config/cloudinary");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const { deleteCachePattern } = require("../utils/cache");

//================== CREATE PATIENT SERVICE

const createPatientService = async (req) => {
  const data = { ...req.body };

  if (data.nationalId) {
    data.nationalId = data.nationalId.trim();
  }

  // Parallel branch and nationalId validation
  const [branchExists, existingPatient] = await Promise.all([
    Branch.findById(data.branch).select("_id").lean(),
    data.nationalId
      ? Patient.findOne({ nationalId: data.nationalId, clinicId: data.clinicId }).select("_id").lean()
      : Promise.resolve(null),
  ]);

  if (!branchExists) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  if (existingPatient) {
    throw appError.createError(
      FAIL,
      "Patient with this national ID already exists",
      409,
    );
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  // Handle photo upload if present
  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.photo = uploadedImage.secure_url;
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newPatient = new Patient(data);
  await newPatient.save();

  await newPatient.populate([
    { path: "branch", select: "name phone address" },
    { path: "createdBy", select: "name email role" },
  ]);

  deleteCachePattern("dashboard:");
  return newPatient;
};

//================== GET ALL PATIENTS SERVICE

const getAllPatientsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (query.branch) {
    filter.branch = query.branch;
  }

  if (query.createdBy) {
    filter.createdBy = query.createdBy;
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate("branch", "name phone address")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Patient.countDocuments(filter),
  ]);

  return { patients, meta: buildMeta({ page, limit, total }) };
};

//================== GET PATIENT BY ID SERVICE

const getPatientByIdService = async (id, clinicId) => {
  const patient = await Patient.findOne({ _id: id, clinicId })
    .populate("branch", "name phone address")
    .populate("createdBy", "name email role")
    .lean();

  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  return patient;
};

//================== UPDATE PATIENT SERVICE

const updatePatientService = async (id, req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  if (data.nationalId) {
    data.nationalId = data.nationalId.trim();
  }

  const [branchExists, existingPatient] = await Promise.all([
    data.branch ? Branch.findById(data.branch).select("_id").lean() : Promise.resolve(true),
    data.nationalId
      ? Patient.findOne({
          nationalId: data.nationalId,
          clinicId,
          _id: { $ne: id },
        }).select("_id").lean()
      : Promise.resolve(null),
  ]);

  if (data.branch && !branchExists) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  if (existingPatient) {
    throw appError.createError(
      FAIL,
      "Patient with this national ID already exists",
      409,
    );
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.photo = uploadedImage.secure_url;
  }

  const updatedPatient = await Patient.findOneAndUpdate(
    { _id: id, clinicId },
    data,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("branch", "name phone address")
    .populate("createdBy", "name email role");

  if (!updatedPatient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  deleteCachePattern("dashboard:");
  return updatedPatient;
};

//================== DELETE PATIENT SERVICE (Hard Delete)

const deletePatientService = async (id, clinicId) => {
  const deletedPatient = await Patient.findOneAndDelete({ _id: id, clinicId });

  if (!deletedPatient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  deleteCachePattern("dashboard:");
  return deletedPatient;
};

//================== GET PATIENT STATEMENT SERVICE

const getPatientStatementService = async (patientId, clinicId) => {
  const patient = await Patient.findOne({ _id: patientId, clinicId }).select("name phone email").lean();
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  const [invoices, payments] = await Promise.all([
    Invoice.find({ patient: patientId, clinicId })
      .populate("service", "name")
      .populate("doctor", "name specialty")
      .sort({ createdAt: -1 })
      .lean(),
    Payment.find({ patient: patientId, clinicId })
      .populate("invoice", "invoiceNumber")
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean(),
  ]);

  const totalBilled = Number(
    invoices.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0).toFixed(2),
  );
  const totalPaid = Number(
    payments
      .reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0)
      .toFixed(2),
  );
  const totalRemaining = Number((totalBilled - totalPaid).toFixed(2));

  const invoiceTransactions = invoices.map((inv) => ({
    _id: inv._id,
    type: "INVOICE",
    date: inv.issueDate || inv.createdAt,
    referenceNumber: inv.invoiceNumber,
    description: inv.service?.name
      ? `Invoice for service: ${inv.service.name}`
      : inv.notes || "Medical service invoice",
    amount: Number((inv.total || 0).toFixed(2)),
    paidAmount: Number((inv.paidAmount || 0).toFixed(2)),
    remainingAmount: Number((inv.remainingAmount || 0).toFixed(2)),
    status: inv.status,
    doctor: inv.doctor
      ? {
          _id: inv.doctor._id,
          name: inv.doctor.name,
          specialty: inv.doctor.specialty,
        }
      : null,
    service: inv.service
      ? {
          _id: inv.service._id,
          name: inv.service.name,
        }
      : null,
    notes: inv.notes || "",
  }));

  const paymentTransactions = payments.map((pay) => ({
    _id: pay._id,
    type: "PAYMENT",
    date: pay.paymentDate || pay.createdAt,
    referenceNumber: `#PAY-${pay._id.toString().slice(-6).toUpperCase()}`,
    description: pay.notes
      ? `Cash payment via: ${pay.paymentMethod || "cash"} - ${pay.notes}`
      : `Cash payment via: ${pay.paymentMethod || "cash"}`,
    amount: Number((pay.amount || 0).toFixed(2)),
    paymentMethod: pay.paymentMethod || "cash",
    notes: pay.notes || "",
    invoice: pay.invoice
      ? {
          _id: pay.invoice._id,
          invoiceNumber: pay.invoice.invoiceNumber,
        }
      : null,
  }));

  const transactions = [...invoiceTransactions, ...paymentTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return {
    patient: {
      _id: patient._id,
      name: patient.name,
      phone: patient.phone,
      email: patient.email,
    },
    summary: {
      totalBilled,
      totalPaid,
      totalRemaining,
    },
    transactions,
  };
};

module.exports = {
  createPatientService,
  getAllPatientsService,
  getPatientByIdService,
  updatePatientService,
  deletePatientService,
  getPatientStatementService,
};
