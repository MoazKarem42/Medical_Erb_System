const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  getDashboardOverviewService,
  getDashboardAnalyticsService,
} = require("../services/dashboard.service");
const { SUCCESS } = require("../utils/http.status");

//================== GET DASHBOARD OVERVIEW CONTROLLER

const getDashboardOverviewController = asyncErrorWrapper(async (req, res) => {
  const overview = await getDashboardOverviewService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: overview,
  });
});

//================== GET DASHBOARD ANALYTICS CONTROLLER

const getDashboardAnalyticsController = asyncErrorWrapper(async (req, res) => {
  const analytics = await getDashboardAnalyticsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: analytics,
  });
});

module.exports = {
  getDashboardOverviewController,
  getDashboardAnalyticsController,
};
