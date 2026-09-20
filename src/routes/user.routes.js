const express = require("express");

const {
  createUserValidator,
  updateUserValidator,
  userIdValidator,
  changeUserPasswordValidator,
} = require("../validators/user.validator");

const {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
  deleteUserController,
  deactivateUserController,
  reactivateUserController,
  changeUserPasswordController,
} = require("../controller/user.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);
router.use(allowedTo(ADMIN, SUPERADMIN));

router
  .route("/")
  .post(createUserValidator, validateMiddleware, createUserController)
  .get(getAllUsersController);

router
  .route("/:id")
  .get(userIdValidator, validateMiddleware, getUserByIdController)
  .patch(updateUserValidator, validateMiddleware, updateUserController)
  .delete(userIdValidator, validateMiddleware, deleteUserController);

router.patch(
  "/:id/change-password",
  changeUserPasswordValidator,
  validateMiddleware,
  changeUserPasswordController,
);

router.patch(
  "/:id/deactivate",
  userIdValidator,
  validateMiddleware,
  deactivateUserController,
);
router.patch(
  "/:id/reactivate",
  userIdValidator,
  validateMiddleware,
  reactivateUserController,
);

module.exports = router;
