const asyncErrorWrapper = require("../middlewares/error.middleware");

const {
    loginService,
    forgotPasswordService,
    verifyOtpService,
    resetPasswordService,
    changePasswordService,
} = require("../services/auth.service");

const sensitiveFields = require("../utils/sensitive.fields");
const { SUCCESS } = require("../utils/http.status");

//================== LOGIN CONTROLLER

const loginController = asyncErrorWrapper(async (req, res) => {
    const user = await loginService(req.body);

    return res.status(200).json({
        status: SUCCESS,
        data: user,
    });
});

//================== ME CONTROLLER

const meController = asyncErrorWrapper(async (req, res) => {
    return res.status(200).json({
        status: SUCCESS,
        data: sensitiveFields(req.user),
    });
});

//================== FORGET PASSWORD CONTROLLER

const forgetPasswordController = asyncErrorWrapper(async (req, res) => {
    const data = await forgotPasswordService(req.body);

    return res.status(200).json({
        status: SUCCESS,
        data,
    });
});

//================== OTP CONTROLLER

const otpController = asyncErrorWrapper(async (req, res) => {
    const data = await verifyOtpService(req.body);

    return res.status(200).json({
        status: SUCCESS,
        data,
    });
});

//================== RESET PASSWORD CONTROLLER

const resetPasswordController = asyncErrorWrapper(async (req, res) => {
    const data = await resetPasswordService(req.body);

    return res.status(200).json({
        status: SUCCESS,
        data,
    });
});

//================== CHANGE PASSWORD CONTROLLER

const changePasswordController = asyncErrorWrapper(async (req, res) => {
    const data = await changePasswordService(req.user._id, req.body);

    return res.status(200).json({
        status: SUCCESS,
        data,
    });
});

module.exports = {
    loginController,
    meController,
    forgetPasswordController,
    otpController,
    resetPasswordController,
    changePasswordController,
};