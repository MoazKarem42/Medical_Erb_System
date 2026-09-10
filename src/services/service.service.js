const Service = require("../models/service.model");
const Branch = require("../models/branch.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== CREATE SERVICE SERVICE

const createServiceService = async (req) => {
  const data = { ...req.body };

  // Validate Branch
  const branch = await Branch.findOne({ _id: data.branch });
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found or inactive", 404);
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newService = new Service(data);
  await newService.save();

  await newService.populate({ path: "branch", select: "name address phone" });

  return newService;
};

//================== GET ALL SERVICES SERVICE

const getAllServicesService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.branch) filter.branch = query.branch;
  if (query.category) filter.category = query.category;



  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  const [services, total] = await Promise.all([
    Service.find(filter)
      .populate("branch", "name address phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Service.countDocuments(filter),
  ]);

  return { services, meta: buildMeta({ page, limit, total }) };
};

//================== GET SERVICE BY ID SERVICE

const getServiceByIdService = async (id) => {
  const service = await Service.findById(id).populate(
    "branch",
    "name address phone",
  );

  if (!service) {
    throw appError.createError(FAIL, "Service not found", 404);
  }

  return service;
};

//================== UPDATE SERVICE SERVICE

const updateServiceService = async (id, data) => {
  const existingService = await Service.findById(id);
  if (!existingService) {
    throw appError.createError(FAIL, "Service not found", 404);
  }

  if (data.branch) {
    const branch = await Branch.findOne({ _id: data.branch });
    if (!branch) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  const updatedService = await Service.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("branch", "name address phone");

  return updatedService;
};

//================== DELETE SERVICE SERVICE 

const deleteServiceService = async (id) => {
  const deletedService = await Service.findByIdAndDelete(id);

  if (!deletedService) {
    throw appError.createError(FAIL, "Service not found", 404);
  }

  return { message: "Service deleted successfully" };
};

module.exports = {
  createServiceService,
  getAllServicesService,
  getServiceByIdService,
  updateServiceService,
  deleteServiceService,
};
