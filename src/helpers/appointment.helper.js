const Appointment = require("../models/appointment.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { WEEKDAYS } = require("../utils/constants");

// Calculate endTime from startTime ("HH:mm") + duration (mins)
function calculateEndTime(startTime, duration = 30) {
  const [h, m] = startTime.split(":").map(Number);
  const totalMinutes = h * 60 + m + Number(duration);
  const endH = Math.floor(totalMinutes / 60) % 24;
  const endM = totalMinutes % 60;
  return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
}

// Get weekday name from date
function getWeekdayName(date) {
  const d = new Date(date);
  return WEEKDAYS[d.getUTCDay()];
}

// Get UTC start of day and end of day Date objects
function getDayDateRange(date) {
  const apptDate = new Date(date);
  const startOfDay = new Date(
    Date.UTC(
      apptDate.getUTCFullYear(),
      apptDate.getUTCMonth(),
      apptDate.getUTCDate(),
      0,
      0,
      0,
      0,
    ),
  );
  const endOfDay = new Date(
    Date.UTC(
      apptDate.getUTCFullYear(),
      apptDate.getUTCMonth(),
      apptDate.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
  return { startOfDay, endOfDay };
}

// Validate Doctor availability & check appointment conflicts
async function validateDoctorAvailability({
  doctor,
  date,
  startTime,
  endTime,
  excludeId = null,
}) {
  const dayName = getWeekdayName(date);

  // 1. Check doctor's scheduled working days
  if (doctor.workingDays && doctor.workingDays.length > 0) {
    if (!doctor.workingDays.includes(dayName)) {
      throw appError.createError(
        FAIL,
        `Doctor is not available on ${dayName}. Scheduled working days: ${doctor.workingDays.join(", ")}`,
        400,
      );
    }
  }

  // 2. Check doctor's working hours
  if (doctor.workStartTime && startTime < doctor.workStartTime) {
    throw appError.createError(
      FAIL,
      `Appointment start time (${startTime}) is before doctor's working hours (${doctor.workStartTime})`,
      400,
    );
  }

  if (doctor.workEndTime && endTime > doctor.workEndTime) {
    throw appError.createError(
      FAIL,
      `Appointment end time (${endTime}) is after doctor's working hours (${doctor.workEndTime})`,
      400,
    );
  }

  // 3. Check for overlapping active appointments on that day
  const { startOfDay, endOfDay } = getDayDateRange(date);

  const overlapQuery = {
    doctor: doctor._id,
    date: { $gte: startOfDay, $lte: endOfDay },
    status: { $nin: ["cancelled", "no_show"] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (doctor.clinicId) {
    overlapQuery.clinicId = doctor.clinicId;
  }

  if (excludeId) {
    overlapQuery._id = { $ne: excludeId };
  }

  const conflict = await Appointment.findOne(overlapQuery);
  if (conflict) {
    throw appError.createError(
      FAIL,
      `Doctor already has an appointment scheduled during this time slot (${conflict.startTime} - ${conflict.endTime})`,
      409,
    );
  }
}

module.exports = {
  calculateEndTime,
  getWeekdayName,
  getDayDateRange,
  validateDoctorAvailability,
};
