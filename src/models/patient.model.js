const { Schema, model } = require("mongoose");

const patientSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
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
      enum: {
        values: ["male", "female"],
        message: "{VALUE} Is Not A Valid Gender",
      },
    },
    dateOfBirth: {
      type: Date,
    },

    maritalStatus: {
      type: String,
      enum: {
        values: ["single", "married", "divorced", "widowed"],
        message: "{VALUE} Is Not A Valid Marital Status",
      },
      default: null,
    },
    nationalId: {
      type: String,
      trim: true,
      match: [/^\d{14}$/, "National ID Must Be Exactly 14 Digits"],
      default: undefined,
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },
    photo: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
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

patientSchema.index({ clinicId: 1, nationalId: 1 }, { unique: true, sparse: true });
patientSchema.index({ clinicId: 1, phone: 1 });
patientSchema.index({ clinicId: 1, branch: 1 });
patientSchema.index({ clinicId: 1, name: 1 });
patientSchema.index({ clinicId: 1, branch: 1, name: 1 });
patientSchema.index({ clinicId: 1, branch: 1, createdAt: -1 });

const Patient = model("Patient", patientSchema);
module.exports = Patient;
