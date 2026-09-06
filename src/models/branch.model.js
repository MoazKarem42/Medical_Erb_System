const { Schema, model } = require("mongoose");

const branchSchema = new Schema(
  {
    clinic: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    name: {
      type: String,
      required: [true, "Branch Name Is Required"],
      minLength: [2, "Branch Name Must Be 2 Char At least"],
      maxLength: [100, "Branch Name Must Be Less Than 100 Char"],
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
    address: {
      type: String,
      trim: true,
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
    workStartTime: {
      type: String, // "10:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "workStartTime Must Be In HH:mm Format"],
      default: "",
    },
    workEndTime: {
      type: String, // "20:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "workEndTime Must Be In HH:mm Format"],
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

branchSchema.index({ clinic: 1 });
branchSchema.index({ isActive: 1 });

const Branch = model("Branch", branchSchema);
module.exports = Branch;