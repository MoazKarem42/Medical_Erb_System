const Reminder = require("../models/reminder.model");
const Patient = require("../models/patient.model");
const Doctor = require("../models/doctor.model");
const Branch = require("../models/branch.model");
const Appointment = require("../models/appointment.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  formatPhoneForWhatsApp,
  buildReminderWhatsAppMessage,
  generateWhatsAppUrl,
} = require("../helpers/reminder.helper");
const { sendWhatsAppMessage } = require("./whatsapp.service");

//================== CREATE REMINDER SERVICE

const createReminderService = async (data, userId) => {
  // Validate Patient
  const patient = await Patient.findById(data.patient);
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  // Validate Doctor if provided
  if (data.doctor) {
    const doctor = await Doctor.findOne({ _id: data.doctor, isActive: true });
    if (!doctor) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  // Validate Branch
  const branch = await Branch.findById(data.branch);
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  // Validate Appointment if provided
  if (data.appointment) {
    const appointment = await Appointment.findById(data.appointment);
    if (!appointment) {
      throw appError.createError(FAIL, "Appointment not found", 404);
    }
  }

  const payload = {
    ...data,
    status: "pending",
    sentAt: null,
    createdBy: userId,
  };

  const newReminder = new Reminder(payload);
  await newReminder.save();

  await newReminder.populate([
    { path: "patient", select: "name phone email gender dateOfBirth" },
    { path: "doctor", select: "name specialty phone" },
    { path: "branch", select: "name address phone" },
    { path: "appointment", select: "date startTime endTime type status" },
    { path: "createdBy", select: "name username email role" },
  ]);

  return newReminder;
};

//================== GET ALL REMINDERS SERVICE

const getAllRemindersService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (query.patient) filter.patient = query.patient;
  if (query.doctor) filter.doctor = query.doctor;
  if (query.branch) filter.branch = query.branch;
  if (query.appointment) filter.appointment = query.appointment;
  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;

  // Date range filter
  if (query.startDate || query.endDate) {
    filter.reminderDate = {};
    if (query.startDate) {
      const dStart = new Date(query.startDate);
      filter.reminderDate.$gte = new Date(
        Date.UTC(dStart.getUTCFullYear(), dStart.getUTCMonth(), dStart.getUTCDate(), 0, 0, 0, 0)
      );
    }
    if (query.endDate) {
      const dEnd = new Date(query.endDate);
      filter.reminderDate.$lte = new Date(
        Date.UTC(dEnd.getUTCFullYear(), dEnd.getUTCMonth(), dEnd.getUTCDate(), 23, 59, 59, 999)
      );
    }
  } else if (query.date || query.reminderDate) {
    const targetDate = query.date || query.reminderDate;
    const d = new Date(targetDate);
    const startOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0)
    );
    const endOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999)
    );
    filter.reminderDate = { $gte: startOfDay, $lte: endOfDay };
  }

  // Optional search term
  if (query.search && query.search.trim()) {
    const searchRegex = new RegExp(query.search.trim(), "i");
    filter.$or = [{ message: searchRegex }];
  }

  const [reminders, total] = await Promise.all([
    Reminder.find(filter)
      .populate("patient", "name phone email gender dateOfBirth")
      .populate("doctor", "name specialty phone")
      .populate("branch", "name address phone")
      .populate("appointment", "date startTime endTime type status")
      .populate("createdBy", "name username email role")
      .sort({ reminderDate: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Reminder.countDocuments(filter),
  ]);

  return { reminders, meta: buildMeta({ page, limit, total }) };
};

//================== GET DUE REMINDERS SERVICE (Worklist: pending & reminderDate <= end of today)

const getDueRemindersService = async (query) => {
  const filter = {
    clinicId: query.clinicId,
    status: "pending",
  };

  if (query.branch) filter.branch = query.branch;
  if (query.doctor) filter.doctor = query.doctor;
  if (query.type) filter.type = query.type;

  const now = new Date();
  const endOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );

  filter.reminderDate = { $lte: endOfToday };

  const { page, limit, skip } = getPagination(query);

  const [reminders, total] = await Promise.all([
    Reminder.find(filter)
      .populate("patient", "name phone email gender dateOfBirth")
      .populate("doctor", "name specialty phone")
      .populate("branch", "name address phone")
      .populate("appointment", "date startTime endTime type status")
      .populate("createdBy", "name username email role")
      .sort({ reminderDate: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Reminder.countDocuments(filter),
  ]);

  return { reminders, meta: buildMeta({ page, limit, total }) };
};

//================== GET REMINDER BY ID SERVICE

const getReminderByIdService = async (id, clinicId) => {
  const reminder = await Reminder.findOne({ _id: id, clinicId })
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("createdBy", "name username email role")
    .lean();

  if (!reminder) {
    throw appError.createError(FAIL, "Reminder not found", 404);
  }

  return reminder;
};

//================== UPDATE REMINDER SERVICE (Protects status and sentAt)

const updateReminderService = async (id, clinicId, data) => {
  const existingReminder = await Reminder.findOne({ _id: id, clinicId });
  if (!existingReminder) {
    throw appError.createError(FAIL, "Reminder not found", 404);
  }

  // Strip/protect status and sentAt from direct tampering
  const cleanData = { ...data };
  delete cleanData.status;
  delete cleanData.sentAt;
  delete cleanData.createdBy;

  if (cleanData.patient) {
    const patientExists = await Patient.findById(cleanData.patient);
    if (!patientExists) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
  }

  if (cleanData.doctor) {
    const doctorExists = await Doctor.findOne({ _id: cleanData.doctor, isActive: true });
    if (!doctorExists) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  if (cleanData.branch) {
    const branchExists = await Branch.findById(cleanData.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (cleanData.appointment) {
    const appointmentExists = await Appointment.findById(cleanData.appointment);
    if (!appointmentExists) {
      throw appError.createError(FAIL, "Appointment not found", 404);
    }
  }

  const updatedReminder = await Reminder.findOneAndUpdate(
    { _id: id, clinicId },
    cleanData,
    { new: true, runValidators: true }
  )
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("createdBy", "name username email role");

  return updatedReminder;
};

//================== UPDATE REMINDER STATUS SERVICE (Dedicated for Drag & Drop / manual transition)

const updateReminderStatusService = async (id, clinicId, newStatus) => {
  const existingReminder = await Reminder.findOne({ _id: id, clinicId });
  if (!existingReminder) {
    throw appError.createError(FAIL, "Reminder not found", 404);
  }

  const updateFields = { status: newStatus };
  if (newStatus === "sent") {
    updateFields.sentAt = new Date();
  } else if (newStatus === "pending") {
    updateFields.sentAt = null;
  }

  const updatedReminder = await Reminder.findOneAndUpdate(
    { _id: id, clinicId },
    updateFields,
    { new: true, runValidators: true }
  )
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("createdBy", "name username email role");

  return updatedReminder;
};

//================== DELETE REMINDER SERVICE (Soft delete by setting status = "cancelled")

const deleteReminderService = async (id, clinicId) => {
  const existingReminder = await Reminder.findOne({ _id: id, clinicId });
  if (!existingReminder) {
    throw appError.createError(FAIL, "Reminder not found", 404);
  }

  const cancelledReminder = await Reminder.findOneAndUpdate(
    { _id: id, clinicId },
    { status: "cancelled" },
    { new: true }
  )
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status")
    .populate("createdBy", "name username email role");

  return cancelledReminder;
};

//================== SEND REMINDER VIA WHATSAPP SERVICE

const sendReminderWhatsAppService = async (id, clinicId, customPhone) => {
  const reminder = await Reminder.findOne({ _id: id, clinicId })
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone")
    .populate("branch", "name address phone")
    .populate("appointment", "date startTime endTime type status");

  if (!reminder) {
    throw appError.createError(FAIL, "Reminder not found", 404);
  }

  const rawPhone = customPhone || reminder.patient?.phone;
  if (!rawPhone || !rawPhone.trim()) {
    throw appError.createError(
      FAIL,
      "No phone number provided in request body and no phone number found for this patient",
      400
    );
  }

  const formattedPhone = formatPhoneForWhatsApp(rawPhone);
  const message = buildReminderWhatsAppMessage(reminder);
  const whatsappUrl = generateWhatsAppUrl(formattedPhone, message);

  const apiResult = await sendWhatsAppMessage({
    to: formattedPhone,
    message,
  });

  // Automatically update status to 'sent' and record sentAt
  reminder.status = "sent";
  reminder.sentAt = new Date();
  await reminder.save();

  return {
    reminderId: reminder._id,
    patientName: reminder.patient?.name,
    doctorName: reminder.doctor?.name,
    phone: formattedPhone,
    whatsappUrl,
    message,
    status: reminder.status,
    sentAt: reminder.sentAt,
    sentViaApi: apiResult.sentViaApi,
    apiResponse: apiResult.providerResponse || apiResult.error || null,
  };
};

module.exports = {
  createReminderService,
  getAllRemindersService,
  getDueRemindersService,
  getReminderByIdService,
  updateReminderService,
  updateReminderStatusService,
  deleteReminderService,
  sendReminderWhatsAppService,
};
