const Appointment = require("../models/appointment.model");
const Doctor = require("../models/doctor.model");
const Patient = require("../models/patient.model");
const Branch = require("../models/branch.model");
const Room = require("../models/room.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  calculateEndTime,
  getDayDateRange,
  validateDoctorAvailability,
} = require("../helpers/appointment.helper");
const { deleteCachePattern } = require("../utils/cache");
const { createNotification } = require("../helpers/notification.helper");

//================== CREATE APPOINTMENT SERVICE

const createAppointmentService = async (req) => {
  const data = { ...req.body };

  // Parallel validations for Doctor, Patient, Branch, and Room
  const [doctor, patient, branch, room] = await Promise.all([
    Doctor.findOne({ _id: data.doctor, isActive: true }),
    Patient.findById(data.patient).select("_id").lean(),
    Branch.findById(data.branch).select("_id").lean(),
    data.room ? Room.findById(data.room).select("_id").lean() : Promise.resolve(null),
  ]);

  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }
  if (data.room && !room) {
    throw appError.createError(FAIL, "Room not found", 404);
  }

  // Compute endTime if not provided
  const duration = data.duration || 30;
  if (!data.endTime) {
    data.endTime = calculateEndTime(data.startTime, duration);
  }

  if (data.startTime >= data.endTime) {
    throw appError.createError(FAIL, "Start time must be before end time", 400);
  }

  // Validate doctor availability
  await validateDoctorAvailability({
    doctor,
    date: data.date,
    startTime: data.startTime,
    endTime: data.endTime,
  });

  // Default fee if not passed
  if (typeof data.fee === "undefined") {
    data.fee = data.type === "follow_up" ? doctor.followUpFee : doctor.consultationFee;
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newAppointment = new Appointment(data);
  await newAppointment.save();

  await newAppointment.populate([
    { path: "patient", select: "name phone email gender" },
    { path: "doctor", select: "name specialty phone consultationFee" },
    { path: "branch", select: "name address phone" },
    { path: "room", select: "name number type floor" },
    { path: "createdBy", select: "name email role" },
  ]);

  deleteCachePattern("dashboard:");

  await createNotification({
    branch: newAppointment.branch?._id || newAppointment.branch,
    clinicId: newAppointment.clinicId,
    type: "appointment_created",
    title: "New Appointment Scheduled",
    message: `Appointment scheduled for ${newAppointment.patient?.name || "Patient"} with Dr. ${newAppointment.doctor?.name || "Doctor"} on ${newAppointment.date ? new Date(newAppointment.date).toISOString().split("T")[0] : ""} at ${newAppointment.startTime || ""}`,
    relatedId: newAppointment._id,
    relatedModel: "Appointment",
    createdBy: req.user?._id || req.user?.id || null,
  });

  return newAppointment;
};

//================== GET ALL APPOINTMENTS SERVICE

const getAllAppointmentsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (query.doctor) filter.doctor = query.doctor;
  if (query.patient) filter.patient = query.patient;
  if (query.branch) filter.branch = query.branch;
  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;

  if (query.date) {
    const { startOfDay, endOfDay } = getDayDateRange(query.date);
    filter.date = { $gte: startOfDay, $lte: endOfDay };
  }

  // Search specifically by doctor name
  if (query.doctorName && !query.doctor) {
    const safeDoctorName = query.doctorName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingDoctors = await Doctor.find({
      clinicId: query.clinicId,
      name: { $regex: safeDoctorName, $options: "i" },
    }).select("_id").lean();
    filter.doctor = { $in: matchingDoctors.map((d) => d._id) };
  }

  // Search specifically by patient name
  if (query.patientName && !query.patient) {
    const safePatientName = query.patientName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingPatients = await Patient.find({
      clinicId: query.clinicId,
      name: { $regex: safePatientName, $options: "i" },
    }).select("_id").lean();
    filter.patient = { $in: matchingPatients.map((p) => p._id) };
  }

  // General search across doctor name and patient name
  if (query.search) {
    const safeSearch = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [matchingPatients, matchingDoctors] = await Promise.all([
      Patient.find({
        clinicId: query.clinicId,
        name: { $regex: safeSearch, $options: "i" },
      }).select("_id").lean(),
      Doctor.find({
        clinicId: query.clinicId,
        name: { $regex: safeSearch, $options: "i" },
      }).select("_id").lean(),
    ]);

    const patientIds = matchingPatients.map((p) => p._id);
    const doctorIds = matchingDoctors.map((d) => d._id);

    const searchConditions = [
      { patient: { $in: patientIds } },
      { doctor: { $in: doctorIds } },
    ];

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
      delete filter.$or;
    } else {
      filter.$or = searchConditions;
    }
  }


  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate("patient", "name phone email gender")
      .populate("doctor", "name specialty phone consultationFee")
      .populate("branch", "name address phone")
      .populate("room", "name number type floor")
      .populate("createdBy", "name email role")
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  return { appointments, meta: buildMeta({ page, limit, total }) };
};

//================== GET APPOINTMENT BY ID SERVICE

const getAppointmentByIdService = async (id, clinicId) => {
  const appointment = await Appointment.findOne({ _id: id, clinicId })
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone consultationFee")
    .populate("branch", "name address phone")
    .populate("room", "name number type floor")
    .populate("createdBy", "name email role")
    .lean();

  if (!appointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  return appointment;
};

//================== UPDATE APPOINTMENT SERVICE

const updateAppointmentService = async (id, req) => {
  const data = { ...req.body };
  const clinicId = req.clinicId;

  const existingAppointment = await Appointment.findOne({ _id: id, clinicId });
  if (!existingAppointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  const doctorId = data.doctor || existingAppointment.doctor;
  const [doctor, patientExists, branchExists, roomExists] = await Promise.all([
    Doctor.findOne({ _id: doctorId, isActive: true }),
    data.patient ? Patient.findById(data.patient).select("_id").lean() : Promise.resolve(true),
    data.branch ? Branch.findById(data.branch).select("_id").lean() : Promise.resolve(true),
    data.room ? Room.findById(data.room).select("_id").lean() : Promise.resolve(true),
  ]);

  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }

  if (data.patient && !patientExists) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  if (data.branch && !branchExists) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  if (data.room && !roomExists) {
    throw appError.createError(FAIL, "Room not found", 404);
  }

  const targetDate = data.date || existingAppointment.date;
  const targetStartTime = data.startTime || existingAppointment.startTime;
  const targetDuration = data.duration || existingAppointment.duration || 30;
  const targetEndTime =
    data.endTime ||
    (data.startTime || data.duration
      ? calculateEndTime(targetStartTime, targetDuration)
      : existingAppointment.endTime);

  data.endTime = targetEndTime;

  if (targetStartTime >= targetEndTime) {
    throw appError.createError(FAIL, "Start time must be before end time", 400);
  }

  // Validate availability if schedule or doctor changed
  const scheduleChanged =
    data.date ||
    data.startTime ||
    data.endTime ||
    data.duration ||
    (data.doctor && String(data.doctor) !== String(existingAppointment.doctor));

  if (scheduleChanged) {
    await validateDoctorAvailability({
      doctor,
      date: targetDate,
      startTime: targetStartTime,
      endTime: targetEndTime,
      excludeId: id,
    });
  }

  const updatedAppointment = await Appointment.findOneAndUpdate(
    { _id: id, clinicId },
    data,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone consultationFee")
    .populate("branch", "name address phone")
    .populate("room", "name number type floor")
    .populate("createdBy", "name email role");

  deleteCachePattern("dashboard:");

  const statusChanged = data.status && data.status !== existingAppointment.status;
  if (statusChanged) {
    await createNotification({
      branch: updatedAppointment.branch?._id || updatedAppointment.branch,
      clinicId: updatedAppointment.clinicId,
      type: "appointment_status_changed",
      title: "Appointment Status Updated",
      message: `Appointment for ${updatedAppointment.patient?.name || "Patient"} status changed to ${updatedAppointment.status}`,
      relatedId: updatedAppointment._id,
      relatedModel: "Appointment",
      createdBy: req.user?._id || req.user?.id || null,
    });
  }

  return updatedAppointment;
};

//================== DELETE APPOINTMENT SERVICE (Soft Cancel)

const deleteAppointmentService = async (id, clinicId) => {
  const cancelledAppointment = await Appointment.findOneAndUpdate(
    { _id: id, clinicId },
    { status: "cancelled" },
    { new: true },
  )
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone consultationFee")
    .populate("branch", "name address phone")
    .populate("room", "name number type floor")
    .populate("createdBy", "name email role");

  if (!cancelledAppointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  deleteCachePattern("dashboard:");

  await createNotification({
    branch: cancelledAppointment.branch?._id || cancelledAppointment.branch,
    clinicId: cancelledAppointment.clinicId,
    type: "appointment_status_changed",
    title: "Appointment Cancelled",
    message: `Appointment for ${cancelledAppointment.patient?.name || "Patient"} has been cancelled`,
    relatedId: cancelledAppointment._id,
    relatedModel: "Appointment",
    createdBy: cancelledAppointment.createdBy?._id || null,
  });

  return {message:"Appointment Canceled Successfully"};
};

module.exports = {
  createAppointmentService,
  getAllAppointmentsService,
  getAppointmentByIdService,
  updateAppointmentService,
  deleteAppointmentService,
};
