const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
  deactivateUserService,
  reactivateUserService,
  changeUserPasswordService,
} = require("../services/user.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE USER CONTROLLER

const createUserController = asyncErrorWrapper(async (req, res) => {
  const user = await createUserService({
    ...req.body,
    clinicId: req.clinicId || req.body.clinicId,
  });

  return res.status(201).json({
    status: SUCCESS,
    data: user,
  });
});

//================== GET ALL USERS CONTROLLER

const getAllUsersController = asyncErrorWrapper(async (req, res) => {
  const isSuperAdmin = req.user.role === "superadmin";

  const { users, meta } = await getAllUsersService({
    ...req.query,
    ...(isSuperAdmin ? {} : { clinicId: req.clinicId }),
  });

  return res.status(200).json({
    status: SUCCESS,
    data: users,
    meta,
  });
});

//================== GET USER BY ID CONTROLLER

const getUserByIdController = asyncErrorWrapper(async (req, res) => {
  const user = await getUserByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: user,
  });
});

//================== UPDATE USER CONTROLLER

const updateUserController = asyncErrorWrapper(async (req, res) => {
  const user = await updateUserService(req.params.id, req.clinicId, req.body);

  return res.status(200).json({
    status: SUCCESS,
    data: user,
  });
});

//================== DELETE USER CONTROLLER (Hard Delete)

const deleteUserController = asyncErrorWrapper(async (req, res) => {
  await deleteUserService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "User deleted successfully",
  });
});

//================== DEACTIVATE USER CONTROLLER

const deactivateUserController = asyncErrorWrapper(async (req, res) => {
  const user = await deactivateUserService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "User deactivated successfully",
    data: user,
  });
});

//================== REACTIVATE USER CONTROLLER

const reactivateUserController = asyncErrorWrapper(async (req, res) => {
  const user = await reactivateUserService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "User reactivated successfully",
    data: user,
  });
});

//================== CHANGE USER PASSWORD CONTROLLER

const changeUserPasswordController = asyncErrorWrapper(async (req, res) => {
  const password = req.body.password || req.body.newPassword;
  await changeUserPasswordService(req.params.id, req.clinicId, password);

  return res.status(200).json({
    status: SUCCESS,
    message: "Password changed successfully",
  });
});

module.exports = {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
  deleteUserController,
  deactivateUserController,
  reactivateUserController,
  changeUserPasswordController,
};
