const { Schema, model } = require("mongoose");

const clinicSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Clinic Name Is Required"],
      minLength: [2, "Clinic Name Must Be 2 Char At least"],
      maxLength: [100, "Clinic Name Must Be Less Than 100 Char"],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please Provide A Valid Email"],
      default: "",
    },
    taxNumber: {
      type: String,
      trim: true,
      default: "",
    },
    logo: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

clinicSchema.index({ isActive: 1 });

const Clinic = model("Clinic", clinicSchema);
module.exports = Clinic;
