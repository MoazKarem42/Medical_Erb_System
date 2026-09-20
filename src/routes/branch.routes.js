const express = require("express");

const {
  createBranchValidator,
  updateBranchValidator,
  branchIdValidator,
} = require("../validators/branch.validator");

const {
  createBranchController,
  getAllBranchesController,
  getBranchByIdController,
  updateBranchController,
  deleteBranchController,
} = require("../controller/branch.controller");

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
    createBranchValidator,
    validateMiddleware,
    createBranchController,
  )
  .get(getAllBranchesController);

router
  .route("/:id")
  .get(branchIdValidator, validateMiddleware, getBranchByIdController)
  .patch(
    allowedTo(ADMIN, SUPERADMIN),
    updateBranchValidator,
    validateMiddleware,
    updateBranchController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    branchIdValidator,
    validateMiddleware,
    deleteBranchController,
  );

module.exports = router;
