const { Schema, model } = require("mongoose");

const emergencyContactSchema = new Schema(
  {
    name: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    relation: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

// متعمدين نسيبها flexible (arrays of strings) بدل sub-schemas معقدة،
// عشان تصلح لأي تخصص (جلدية/أسنان/عظام...) من غير ما نعمل تعديل بنيوي.
const medicalHistorySchema = new Schema(
  {
    chronicDiseases: { type: [String], default: [] },
    allergies: { type: [String], default: [] },
    previousSurgeries: { type: [String], default: [] },
    currentMedications: { type: [String], default: [] },
  },
  { _id: false },
);

const insuranceSchema = new Schema(
  {
    provider: { type: String, trim: true, default: "" }, // شركة التأمين
    policyNumber: { type: String, trim: true, default: "" }, // رقم بوليصة التأمين
    plan: { type: String, trim: true, default: "" }, // خطة التأمين
    coveragePercentage: {
      type: Number,
      min: [0, "Coverage Percentage Can Not Be Negative"],
      max: [100, "Coverage Percentage Can Not Exceed 100"],
      default: 0,
    },
    expiryDate: { type: Date, default: null },
  },
  { _id: false },
);

const patientSchema = new Schema(
  {
    patientCode: {
      type: String,
      required: [true, "Patient Code Is Required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Patient Name Is Required"],
      minLength: [2, "Name Must Be 2 Char At least"],
      maxLength: [100, "Name Must Be Less Than 100 Char"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone Is Required"],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please Provide A Valid Email"],
      default: "",
    },
    gender: {
      type: String,
      enum: { values: ["male", "female"], message: "{VALUE} Is Not A Valid Gender" },
    },
    dateOfBirth: {
      type: Date,
    },
    bloodType: {
      type: String,
      enum: {
        values: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
        message: "{VALUE} Is Not A Valid Blood Type",
      },
      default: null,
    },
    maritalStatus: {
      type: String,
      enum: {
        values: ["single", "married", "divorced", "widowed"],
        message: "{VALUE} Is Not A Valid Marital Status",
      },
      default: null,
    },
    // sparse + unique: يسمح بمرضى كتير من غير nationalId، بس لو اتسجل لازم يبقى فريد
    nationalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      match: [/^\d{14}$/, "National ID Must Be Exactly 14 Digits"],
      default: undefined,
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    emergencyContact: {
      type: emergencyContactSchema,
      default: () => ({}),
    },
    medicalHistory: {
      type: medicalHistorySchema,
      default: () => ({}),
    },
    insurance: {
      type: insuranceSchema,
      default: () => ({}),
    },
    // صورة المريض (أو أي ملف مرفق وقت التسجيل: صورة/PDF/Word)
    photo: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

// patientCode و nationalId عندهم unique index بالفعل من تعريف الحقل
patientSchema.index({ phone: 1 });
patientSchema.index({ branch: 1 });
patientSchema.index({ branch: 1, name: 1 });

const Patient = model("Patient", patientSchema);
module.exports = Patient;
