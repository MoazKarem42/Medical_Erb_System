const express = require("express");

const { dashboardQueryValidator } = require("../validators/dashboard.validator");
const {
  getDashboardOverviewController,
  getDashboardAnalyticsController,
} = require("../controller/dashboard.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, ACCOUNTANT, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);
router.use(allowedTo(ADMIN, ACCOUNTANT, SUPERADMIN));

router.get(
  "/overview",
  dashboardQueryValidator,
  validateMiddleware,
  getDashboardOverviewController,
);

router.get(
  "/analytics",
  dashboardQueryValidator,
  validateMiddleware,
  getDashboardAnalyticsController,
);

module.exports = router;
