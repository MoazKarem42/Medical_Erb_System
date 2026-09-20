const Prescription = require("../models/prescription.model");
const Patient = require("../models/patient.model");
const Doctor = require("../models/doctor.model");
const Branch = require("../models/branch.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  formatPhoneForWhatsApp,
  buildPrescriptionWhatsAppMessage,
  generateWhatsAppUrl,
} = require("../helpers/prescription.helper");
const { sendWhatsAppMessage } = require("./whatsapp.service");

//================== CREATE PRESCRIPTION SERVICE


const createPrescriptionService = async (data) => {
  // Validate Patient
  const patient = await Patient.findById(data.patient);
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  // Validate Doctor
  const doctor = await Doctor.findOne({ _id: data.doctor, isActive: true });
  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }

  // Validate Branch
  const branch = await Branch.findById(data.branch);
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  const newPrescription = new Prescription(data);
  await newPrescription.save();

  await newPrescription.populate([
    { path: "patient", select: "name phone email gender dateOfBirth" },
    { path: "doctor", select: "name specialty phone" },
    { path: "branch", select: "name address phone" },
  ]);

  return newPrescription;
};

//================== GET ALL PRESCRIPTIONS SERVICE

const getAllPrescriptionsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (query.patient) filter.patient = query.patient;
  if (query.doctor) filter.doctor = query.doctor;
  if (query.branch) filter.branch = query.branch;

  if (query.date || query.prescriptionDate) {
    const targetDate = query.date || query.prescriptionDate;
    const d = new Date(targetDate);
    const startOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0),
    );
    const endOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999),
    );
    filter.prescriptionDate = { $gte: startOfDay, $lte: endOfDay };
  }

  const [prescriptions, total] = await Promise.all([
    Prescription.find(filter)
      .populate("patient", "name phone email gender dateOfBirth")
      .populate("doctor", "name specialty phone")
      .populate("branch", "name address phone")
      .sort({ prescriptionDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Prescription.countDocuments(filter),
  ]);

  return { prescriptions, meta: buildMeta({ page, limit, total }) };
};

//================== GET PRESCRIPTION BY ID SERVICE

const getPrescriptionByIdService = async (id, clinicId) => {
  const prescription = await Prescription.findOne({ _id: id, clinicId })
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .lean();

  if (!prescription) {
    throw appError.createError(FAIL, "Prescription not found", 404);
  }

  return prescription;
};

//================== UPDATE PRESCRIPTION SERVICE

const updatePrescriptionService = async (id, clinicId, data) => {
  const existingPrescription = await Prescription.findOne({ _id: id, clinicId });
  if (!existingPrescription) {
    throw appError.createError(FAIL, "Prescription not found", 404);
  }

  if (data.patient) {
    const patientExists = await Patient.findById(data.patient);
    if (!patientExists) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
  }

  if (data.doctor) {
    const doctorExists = await Doctor.findOne({ _id: data.doctor, isActive: true });
    if (!doctorExists) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  if (data.branch) {
    const branchExists = await Branch.findById(data.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  const updatedPrescription = await Prescription.findOneAndUpdate(
    { _id: id, clinicId },
    data,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone");

  return updatedPrescription;
};

//================== DELETE PRESCRIPTION SERVICE (Hard Delete)

const deletePrescriptionService = async (id, clinicId) => {
  const deletedPrescription = await Prescription.findOneAndDelete({ _id: id, clinicId });

  if (!deletedPrescription) {
    throw appError.createError(FAIL, "Prescription not found", 404);
  }

  return deletedPrescription;
};

//================== SEND PRESCRIPTION VIA WHATSAPP SERVICE

const sendPrescriptionWhatsAppService = async (id, clinicId, customPhone) => {
  const prescription = await Prescription.findOne({ _id: id, clinicId })
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone");

  if (!prescription) {
    throw appError.createError(FAIL, "Prescription not found", 404);
  }

  const rawPhone = customPhone || prescription.patient?.phone;
  if (!rawPhone || !rawPhone.trim()) {
    throw appError.createError(
      FAIL,
      "No phone number provided in request body and no phone number found for this patient",
      400
    );
  }

  const formattedPhone = formatPhoneForWhatsApp(rawPhone);
  const message = buildPrescriptionWhatsAppMessage(prescription);
  const whatsappUrl = generateWhatsAppUrl(formattedPhone, message);

  const apiResult = await sendWhatsAppMessage({
    to: formattedPhone,
    message,
  });

  return {
    prescriptionId: prescription._id,
    patientName: prescription.patient?.name,
    doctorName: prescription.doctor?.name,
    phone: formattedPhone,
    whatsappUrl,
    message,
    sentViaApi: apiResult.sentViaApi,
    apiResponse: apiResult.providerResponse || apiResult.error || null,
  };
};

module.exports = {
  createPrescriptionService,
  getAllPrescriptionsService,
  getPrescriptionByIdService,
  updatePrescriptionService,
  deletePrescriptionService,
  sendPrescriptionWhatsAppService,
};
