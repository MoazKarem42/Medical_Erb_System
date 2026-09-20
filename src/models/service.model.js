const { Schema, model } = require("mongoose");

const serviceSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    name: {
      type: String,
      required: [true, "Service Name Is Required"],
      minLength: [2, "Service Name Must Be 2 Char At least"],
      maxLength: [100, "Service Name Must Be Less Than 100 Char"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      trim: true,
      default: "general",
    },
    price: {
      type: Number,
      required: [true, "Price Is Required"],
      min: [0, "Price Can Not Be Negative"],
    },
    duration: {
      type: Number,
      min: [0, "Duration Can Not Be Negative"],
      default: 30,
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

serviceSchema.index({ clinicId: 1, branch: 1 });

const Service = model("Service", serviceSchema);
module.exports = Service;
