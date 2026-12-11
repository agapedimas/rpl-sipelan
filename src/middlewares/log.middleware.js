const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");

const AccountService = require("../services/account.service");
const ReportService = require("../services/report.service");
const LogCategoryService = require("../services/logCategory.service");

/**
 * Menyediakan districtId untuk Controller.
 * MainMiddleware harus memastikan session sudah valid.
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const accountId = req.session.accountId;
    const { reportId } = req.params;
    const { logCategoryId, value, time } = req.body;

    const reporterDistrictId = await AccountService.getDistrictId(accountId);
    const reportDistrictId = await ReportService.getDistrictId(reportId);

    if (String(reporterDistrictId) !== String(reportDistrictId))
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "general.errors.district_access_denied"));

    return next();
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    const { reportId } = req.params;
    const { logCategoryId, value, time } = req.body;

    if (ValidatorUtil.areFieldsEmpty([logCategoryId, value, time]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "log.errors.required_fields"));
    }

    return next();
}
/** 
 * Make sure given Title, Description, and Submission IDs is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    const { reportId } = req.params;
    let { logCategoryId, value, time } = req.body;
    const pictureBuffer = req.files?.file?.data;

    if (value != null) {
        // Should validate value?
    }

    if (time != null) {
        time = Number(time);
        req.body.time = time;

        if (!Number.isSafeInteger(time) || time <= 0 || Number.isNaN(new Date(time).getTime()))
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log.errors.invalid_time"));
    }

    if (pictureBuffer != null) {
        if (pictureBuffer.length > 3000000)
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "general.errors.file_too_large"));
    } 

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    const { reportId } = req.params;
    const { logCategoryId, value, time } = req.body;

    if (logCategoryId != null) {
        if (await LogCategoryService.doesLogCategoryExist(logCategoryId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log.errors.category_not_found", logCategoryId));
        }
    }
    if (reportId != null) {
        if (await ReportService.doesReportExist(reportId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "report.errors.not_found"));
        }
    }

    return next();
}

module.exports = {
    checkDistrictAccess,
    checkRequiredFields,
    checkValidity,
    checkExistence
};
