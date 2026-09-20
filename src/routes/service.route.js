const express = require("express");

const {
  createServiceValidator,
  updateServiceValidator,
  serviceIdValidator,
} = require("../validators/service.validator");

const {
  createServiceController,
  getAllServicesController,
  getServiceByIdController,
  updateServiceController,
  deleteServiceController,
} = require("../controller/service.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, SUPERADMIN),
    createServiceValidator,
    validateMiddleware,
    createServiceController,
  )
  .get(getAllServicesController);

router
  .route("/:id")
  .get(serviceIdValidator, validateMiddleware, getServiceByIdController)
  .patch(
    allowedTo(ADMIN, SUPERADMIN),
    updateServiceValidator,
    validateMiddleware,
    updateServiceController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    serviceIdValidator,
    validateMiddleware,
    deleteServiceController,
  );

module.exports = router;
