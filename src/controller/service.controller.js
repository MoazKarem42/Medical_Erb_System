const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createServiceService,
  getAllServicesService,
  getServiceByIdService,
  updateServiceService,
  deleteServiceService,
} = require("../services/service.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE SERVICE CONTROLLER

const createServiceController = asyncErrorWrapper(async (req, res) => {
  const service = await createServiceService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: service,
  });
});

//================== GET ALL SERVICES CONTROLLER

const getAllServicesController = asyncErrorWrapper(async (req, res) => {
  const { services, meta } = await getAllServicesService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: services,
    meta,
  });
});

//================== GET SERVICE BY ID CONTROLLER

const getServiceByIdController = asyncErrorWrapper(async (req, res) => {
  const service = await getServiceByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: service,
  });
});

//================== UPDATE SERVICE CONTROLLER

const updateServiceController = asyncErrorWrapper(async (req, res) => {
  const service = await updateServiceService(
    req.params.id,
    req.clinicId,
    req.body,
  );

  return res.status(200).json({
    status: SUCCESS,
    data: service,
  });
});

//================== DELETE SERVICE CONTROLLER (Soft Delete)

const deleteServiceController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteServiceService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  createServiceController,
  getAllServicesController,
  getServiceByIdController,
  updateServiceController,
  deleteServiceController,
};
