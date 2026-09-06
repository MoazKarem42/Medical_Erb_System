const { Schema, model } = require("mongoose");

const doctorSchema = new Schema(
  {
    // مرتبط بحساب User لتسجيل الدخول، لكنه اختياري (زي ما ظاهر في فورم
    // "إنشاء طبيب جديد": فيه checkbox "إنشاء حساب دخول للطبيب (اختياري)").
    // مش كل طبيب لازم يكون ليه حساب دخول في النظام.
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    name: {
      type: String,
      required: [true, "Doctor Name Is Required"],
      minLength: [2, "Name Must Be 2 Char At least"],
      maxLength: [100, "Name Must Be Less Than 100 Char"],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please Provide A Valid Email"],
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    // نص حر بدل enum مقفول عشان الفورم بيسمح "اختر تخصصًا أو اكتب واحدًا جديدًا"
    specialty: {
      type: String,
      required: [true, "Specialty Is Required"],
      trim: true,
    },
    qualification: {
      type: String,
      trim: true,
      default: "",
    },
    // اختياري (مش كل الأطباء عندهم رقم ترخيص مسجل وقت الإدخال)، لكن لو
    // اتسجل لازم يكون فريد. sparse عشان نسمح بأكتر من طبيب بدون رقم ترخيص.
    licenseNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
    },
    gender: {
      type: String,
      enum: { values: ["male", "female"], message: "{VALUE} Is Not A Valid Gender" },
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxLength: [1000, "Bio Must Be Less Than 1000 Char"],
      default: "",
    },
    consultationFee: {
      type: Number,
      min: [0, "Consultation Fee Can Not Be Negative"],
      default: 0,
    },
    followUpFee: {
      type: Number,
      min: [0, "Follow Up Fee Can Not Be Negative"],
      default: 0,
    },
    // بدل ما كل يوم يكون له وقت مختلف، الفورم بيستخدم شيفت واحد موحّد
    // (بداية/نهاية العمل) + اختيار أيام العمل اللي الشيفت ده شغال فيها.
    workStartTime: {
      type: String, // "09:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "workStartTime Must Be In HH:mm Format"],
      default: "",
    },
    workEndTime: {
      type: String, // "17:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "workEndTime Must Be In HH:mm Format"],
      default: "",
    },
    workingDays: {
      type: [String],
      enum: {
        values: [
          "saturday",
          "sunday",
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
        ],
        message: "{VALUE} Is Not A Valid Day",
      },
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// licenseNumber و user عندهم index بالفعل من تعريف الحقل
doctorSchema.index({ branch: 1 });
doctorSchema.index({ specialty: 1 });

const Doctor = model("Doctor", doctorSchema);
module.exports = Doctor;
