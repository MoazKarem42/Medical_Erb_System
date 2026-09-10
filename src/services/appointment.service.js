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

//================== CREATE APPOINTMENT SERVICE

const createAppointmentService = async (req) => {
  const data = { ...req.body };

  // Validate Doctor
  const doctor = await Doctor.findOne({ _id: data.doctor, isActive: true });
  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }

  // Validate Patient
  const patient = await Patient.findById(data.patient);
  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  // Validate Branch
  const branch = await Branch.findById(data.branch);
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  // Validate Room if provided
  if (data.room) {
    const room = await Room.findById(data.room);
    if (!room) {
      throw appError.createError(FAIL, "Room not found", 404);
    }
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

  return newAppointment;
};

//================== GET ALL APPOINTMENTS SERVICE

const getAllAppointmentsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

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
      name: { $regex: safeDoctorName, $options: "i" },
    }).select("_id");
    filter.doctor = { $in: matchingDoctors.map((d) => d._id) };
  }

  // Search specifically by patient name
  if (query.patientName && !query.patient) {
    const safePatientName = query.patientName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingPatients = await Patient.find({
      name: { $regex: safePatientName, $options: "i" },
    }).select("_id");
    filter.patient = { $in: matchingPatients.map((p) => p._id) };
  }

  // General search across doctor name and patient name
  if (query.search) {
    const safeSearch = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [matchingPatients, matchingDoctors] = await Promise.all([
      Patient.find({
        name: { $regex: safeSearch, $options: "i" },
      }).select("_id"),
      Doctor.find({
        name: { $regex: safeSearch, $options: "i" },
      }).select("_id"),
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
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);

  return { appointments, meta: buildMeta({ page, limit, total }) };
};

//================== GET APPOINTMENT BY ID SERVICE

const getAppointmentByIdService = async (id) => {
  const appointment = await Appointment.findById(id)
    .populate("patient", "name phone email gender")
    .populate("doctor", "name specialty phone consultationFee")
    .populate("branch", "name address phone")
    .populate("room", "name number type floor")
    .populate("createdBy", "name email role");

  if (!appointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  return appointment;
};

//================== UPDATE APPOINTMENT SERVICE

const updateAppointmentService = async (id, req) => {
  const data = { ...req.body };

  const existingAppointment = await Appointment.findById(id);
  if (!existingAppointment) {
    throw appError.createError(FAIL, "Appointment not found", 404);
  }

  const doctorId = data.doctor || existingAppointment.doctor;
  const doctor = await Doctor.findOne({ _id: doctorId, isActive: true });
  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found or inactive", 404);
  }

  if (data.patient) {
    const patientExists = await Patient.findById(data.patient);
    if (!patientExists) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
  }

  if (data.branch) {
    const branchExists = await Branch.findById(data.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.room) {
    const roomExists = await Room.findById(data.room);
    if (!roomExists) {
      throw appError.createError(FAIL, "Room not found", 404);
    }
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

  const updatedAppointment = await Appointment.findByIdAndUpdate(
    id,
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

  return updatedAppointment;
};

//================== DELETE APPOINTMENT SERVICE (Soft Cancel)

const deleteAppointmentService = async (id) => {
  const cancelledAppointment = await Appointment.findByIdAndUpdate(
    id,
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

  return {message:"Appointment Canceled Successfully"};
};

module.exports = {
  createAppointmentService,
  getAllAppointmentsService,
  getAppointmentByIdService,
  updateAppointmentService,
  deleteAppointmentService,
};
