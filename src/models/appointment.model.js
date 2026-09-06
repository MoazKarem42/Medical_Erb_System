const { Schema, model } = require("mongoose");

const appointmentSchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor Is Required"],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },
    date: {
      type: Date,
      required: [true, "Appointment Date Is Required"],
    },
    startTime: {
      type: String, // "10:30"
      required: [true, "Start Time Is Required"],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "startTime Must Be In HH:mm Format"],
    },
    endTime: {
      type: String,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "endTime Must Be In HH:mm Format"],
    },
    // بالدقايق، بيتحسب منها endTime تلقائيًا في الـ Service لو مش متبعتة
    duration: {
      type: Number,
      min: [5, "Duration Must Be At Least 5 Minutes"],
      default: 30,
    },
    type: {
      type: String,
      enum: {
        values: ["consultation", "follow_up", "treatment", "procedure", "emergency", "other"],
        message: "{VALUE} Is Not A Valid Appointment Type",
      },
      default: "consultation",
    },
    status: {
      type: String,
      enum: {
        values: [
          "scheduled",
          "confirmed",
          "checked_in",
          "in_progress",
          "completed",
          "cancelled",
          "no_show",
        ],
        message: "{VALUE} Is Not A Valid Appointment Status",
      },
      default: "scheduled",
    },
    // قيمة الكشف الخاصة بالموعد ده (ممكن تختلف عن consultationFee الافتراضية
    // بتاعة الطبيب). بتتحول لفاتورة تلقائيًا عند تأكيد الموعد (Service layer).
    fee: {
      type: Number,
      min: [0, "Fee Can Not Be Negative"],
      default: 0,
    },
    // لو المريض محوّل من دكتور/قسم تاني (نص حر: "د. سمير - الباطنة")
    referredFrom: {
      type: String,
      trim: true,
      default: "",
    },
    reason: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      enum: {
        values: ["reception", "patient_portal", "phone", "whatsapp", "online"],
        message: "{VALUE} Is Not A Valid Source",
      },
      default: "reception",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

// Note: منع تعارض المواعيد (Overlap) مش بيتعمل هنا بـ unique index،
// ده بيتحقق منه في طبقة الـ Service وقت الحجز (business logic).
appointmentSchema.index({ date: 1 });
appointmentSchema.index({ doctor: 1 });
appointmentSchema.index({ patient: 1 });
appointmentSchema.index({ branch: 1 });
appointmentSchema.index({ status: 1 });

// Compound indexes بتخدم أكتر الاستعلامات شيوعًا في النظام
appointmentSchema.index({ doctor: 1, date: 1 }); // مواعيد الدكتور اليومية
appointmentSchema.index({ patient: 1, date: 1 }); // تاريخ زيارات المريض
appointmentSchema.index({ branch: 1, date: 1 });
appointmentSchema.index({ status: 1, date: 1 });

const Appointment = model("Appointment", appointmentSchema);
module.exports = Appointment;
