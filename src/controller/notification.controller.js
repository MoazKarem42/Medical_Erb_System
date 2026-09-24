const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  getAllNotificationsService,
  getUnreadCountService,
  markAllAsReadService,
  markOneAsReadService,
} = require("../services/notification.service");
const { SUCCESS } = require("../utils/http.status");

//================== GET ALL NOTIFICATIONS CONTROLLER

const getAllNotificationsController = asyncErrorWrapper(async (req, res) => {
  const { notifications, meta } = await getAllNotificationsService(
    {
      ...req.query,
      clinicId: req.clinicId,
    },
    req.user
  );

  return res.status(200).json({
    status: SUCCESS,
    data: notifications,
    meta,
  });
});

//================== GET UNREAD COUNT CONTROLLER

const getUnreadCountController = asyncErrorWrapper(async (req, res) => {
  const data = await getUnreadCountService(
    {
      ...req.query,
      clinicId: req.clinicId,
    },
    req.user
  );

  return res.status(200).json({
    status: SUCCESS,
    data,
  });
});

//================== MARK ALL AS READ CONTROLLER

const markAllAsReadController = asyncErrorWrapper(async (req, res) => {
  const data = await markAllAsReadService(
    {
      branch: req.body?.branch || req.query?.branch,
      clinicId: req.clinicId,
    },
    req.user
  );

  return res.status(200).json({
    status: SUCCESS,
    message: "Notifications marked as read successfully",
    data,
  });
});

//================== MARK ONE AS READ CONTROLLER

const markOneAsReadController = asyncErrorWrapper(async (req, res) => {
  const notification = await markOneAsReadService(
    req.params.id,
    req.user,
    req.clinicId
  );

  return res.status(200).json({
    status: SUCCESS,
    message: "Notification marked as read successfully",
    data: notification,
  });
});

module.exports = {
  getAllNotificationsController,
  getUnreadCountController,
  markAllAsReadController,
  markOneAsReadController,
};
