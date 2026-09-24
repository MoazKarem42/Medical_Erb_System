const express = require("express");

const {
  getNotificationsValidator,
  notificationIdValidator,
  markAllAsReadValidator,
} = require("../validators/notification.validator");

const {
  getAllNotificationsController,
  getUnreadCountController,
  markAllAsReadController,
  markOneAsReadController,
} = require("../controller/notification.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router.get(
  "/",
  getNotificationsValidator,
  validateMiddleware,
  getAllNotificationsController
);

router.get("/unread-count", getUnreadCountController);

router.patch(
  "/read-all",
  markAllAsReadValidator,
  validateMiddleware,
  markAllAsReadController
);

router.patch(
  "/:id/read",
  notificationIdValidator,
  validateMiddleware,
  markOneAsReadController
);

module.exports = router;
