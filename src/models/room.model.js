const { Schema, model } = require("mongoose");

const roomSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    name: {
      type: String,
      required: [true, "Room Name Is Required"],
      trim: true,
    },
    number: {
      type: String,
      trim: true,
      default: "",
    },
    type: {
      type: String,
      enum: {
        values: [
          "examination",
          "consultation",
          "treatment",
          "surgery",
          "dental",
          "physiotherapy",
          "other",
        ],
        message: "{VALUE} Is Not A Valid Room Type",
      },
      default: "consultation",
    },
    floor: {
      type: String,
      trim: true,
      default: "",
    },
    capacity: {
      type: Number,
      min: [1, "Capacity Must Be At Least 1"],
      default: 1,
    },
    // معدات الغرفة (Ultrasound, Dental Chair, Laser Device...) نص حر بدون enum
    equipment: {
      type: [String],
      default: [],
    },
    // Note: مفيش doctor مربوط دايمًا بالغرفة، لأن الغرف بتتشارك بين
    // أكتر من دكتور. الـ Appointment هو اللي بيحدد مين بيستخدم الغرفة إمتى.
    status: {
      type: String,
      enum: {
        values: ["available", "occupied", "maintenance", "inactive"],
        message: "{VALUE} Is Not A Valid Room Status",
      },
      default: "available",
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
  },
  { timestamps: true },
);

roomSchema.index({ clinicId: 1, branch: 1 });
roomSchema.index({ clinicId: 1, status: 1 });
roomSchema.index({ clinicId: 1, branch: 1, status: 1 });

const Room = model("Room", roomSchema);
module.exports = Room;
