const Notification = require("../models/notification.model");
const { getIO } = require("../realtime/socket");


const createNotification = async (payload) => {
  try {
    const branchId = payload.branch?._id || payload.branch;
    const clinicId = payload.clinicId?._id || payload.clinicId || null;
    const createdBy = payload.createdBy?._id || payload.createdBy || null;
    const relatedId = payload.relatedId?._id || payload.relatedId || null;

    if (!branchId) {
      console.warn(" Notification skipped: branch is required");
      return null;
    }

    const notification = new Notification({
      branch: branchId,
      clinicId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      relatedId,
      relatedModel: payload.relatedModel || null,
      createdBy,
      readBy: [],
    });

    const savedNotification = await notification.save();

    // Safely broadcast via Socket.io wrapped in try/catch
    try {
      const io = getIO();
      if (io && branchId) {
        const branchRoom = `branch:${branchId.toString()}`;
        io.to(branchRoom).emit("new_notification", {
          ...savedNotification.toObject(),
          isRead: false,
        });
      }
    } catch (socketError) {
      console.error(
        " Socket.io broadcast failed in createNotification:",
        socketError.message
      );
    }

    return savedNotification;
  } catch (error) {
    console.error(" Failed to create notification:", error.message);
    return null;
  }
};

module.exports = {
  createNotification,
};
