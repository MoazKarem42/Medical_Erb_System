const { Schema, model } = require("mongoose");

const workingHourSchema = new Schema(
  {
    day: {
      type: String,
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
      required: [true, "Day Is Required"],
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    startTime: {
      type: String, // "09:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "startTime Must Be In HH:mm Format"],
    },
    endTime: {
      type: String, // "17:00"
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "endTime Must Be In HH:mm Format"],
    },
  },
  { _id: false },
);

const branchSchema = new Schema(
  {
    // كل فرع لازم يكون تابع لعيادة (Clinic) واحدة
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
      country: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      street: { type: String, trim: true, default: "" },
      building: { type: String, trim: true, default: "" },
      postalCode: { type: String, trim: true, default: "" },
    },
    // بيسمح لكل فرع يحدد ساعات عمل مختلفة لكل يوم في الأسبوع
    workingHours: {
      type: [workingHourSchema],
      default: [],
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
