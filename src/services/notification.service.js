const Notification = require("../models/notification.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== GET ALL NOTIFICATIONS SERVICE

const getAllNotificationsService = async (query, user) => {
  const { page, limit, skip } = getPagination(query);
  const userId = user._id || user.id;
  const branchId = query.branch || user.branch;

  const filter = {};

  if (branchId) {
    filter.branch = branchId;
  }

  if (query.clinicId) {
    filter.clinicId = query.clinicId;
  }

  if (query.type) {
    filter.type = query.type;
  }

  if (query.isRead !== undefined && query.isRead !== "") {
    const isReadBool = query.isRead === "true" || query.isRead === true;
    if (isReadBool) {
      filter.readBy = userId;
    } else {
      filter.readBy = { $ne: userId };
    }
  }

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name email role")
      .lean(),
    Notification.countDocuments(filter),
  ]);

  const userIdStr = String(userId);
  const formattedNotifications = notifications.map((item) => ({
    ...item,
    isRead:
      Array.isArray(item.readBy) &&
      item.readBy.some((id) => String(id) === userIdStr),
  }));

  return {
    notifications: formattedNotifications,
    meta: buildMeta({ page, limit, total }),
  };
};

//================== GET UNREAD COUNT SERVICE

const getUnreadCountService = async (query, user) => {
  const userId = user._id || user.id;
  const branchId = query.branch || user.branch;

  const filter = {
    readBy: { $ne: userId },
  };

  if (branchId) {
    filter.branch = branchId;
  }

  if (query.clinicId) {
    filter.clinicId = query.clinicId;
  }

  const unreadCount = await Notification.countDocuments(filter);

  return { unreadCount };
};

//================== MARK ALL AS READ SERVICE

const markAllAsReadService = async (params, user) => {
  const userId = user._id || user.id;
  const branchId = params.branch || user.branch;

  const filter = {
    readBy: { $ne: userId },
  };

  if (branchId) {
    filter.branch = branchId;
  }

  if (params.clinicId) {
    filter.clinicId = params.clinicId;
  }

  const result = await Notification.updateMany(filter, {
    $addToSet: { readBy: userId },
  });

  return {
    modifiedCount: result.modifiedCount,
  };
};

//================== MARK ONE NOTIFICATION AS READ SERVICE

const markOneAsReadService = async (id, user, clinicId) => {
  const userId = user._id || user.id;
  const filter = { _id: id };

  if (clinicId) {
    filter.clinicId = clinicId;
  }

  const notification = await Notification.findOneAndUpdate(
    filter,
    { $addToSet: { readBy: userId } },
    { new: true }
  )
    .populate("createdBy", "name email role")
    .lean();

  if (!notification) {
    throw appError.createError(FAIL, "Notification not found", 404);
  }

  const userIdStr = String(userId);
  const formattedNotification = {
    ...notification,
    isRead:
      Array.isArray(notification.readBy) &&
      notification.readBy.some((id) => String(id) === userIdStr),
  };

  return formattedNotification;
};

module.exports = {
  getAllNotificationsService,
  getUnreadCountService,
  markAllAsReadService,
  markOneAsReadService,
};
