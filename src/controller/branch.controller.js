const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createBranchService,
  getAllBranchesService,
  getBranchByIdService,
  updateBranchService,
  deleteBranchService,
} = require("../services/branch.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE BRANCH CONTROLLER

const createBranchController = asyncErrorWrapper(async (req, res) => {
  const branch = await createBranchService({
    ...req.body,
    clinicId: req.clinicId,
  });

  return res.status(201).json({
    status: SUCCESS,
    data: branch,
  });
});

//================== GET ALL BRANCHES CONTROLLER

const getAllBranchesController = asyncErrorWrapper(async (req, res) => {
  const { branches, meta } = await getAllBranchesService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: branches,
    meta,
  });
});

//================== GET BRANCH BY ID CONTROLLER

const getBranchByIdController = asyncErrorWrapper(async (req, res) => {
  const branch = await getBranchByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: branch,
  });
});

//================== UPDATE BRANCH CONTROLLER

const updateBranchController = asyncErrorWrapper(async (req, res) => {
  const branch = await updateBranchService(
    req.params.id,
    req.clinicId,
    req.body,
  );

  return res.status(200).json({
    status: SUCCESS,
    data: branch,
  });
});

//================== DELETE BRANCH CONTROLLER (Hard Delete)

const deleteBranchController = asyncErrorWrapper(async (req, res) => {
  await deleteBranchService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "Branch deleted successfully",
  });
});

module.exports = {
  createBranchController,
  getAllBranchesController,
  getBranchByIdController,
  updateBranchController,
  deleteBranchController,
};
