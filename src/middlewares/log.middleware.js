const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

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
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "log.errors.DISTRICT_ACCESS_FORBIDDEN"));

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
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "log.errors.LOG_FIELDS_REQUIRED"));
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
    let { languageId } = req.session;

    if (value != null) {
        const logCategory = await LogCategoryService.findByLogCategoryId(logCategoryId);
        
        if (logCategory === null) {
            const errorString = LanguageUtil.getString(languageId, "log.value.errors.NO_CATEGORY");
            return ResponseUtil.sendApiResponse(res, 400, errorString);
        }

        if (logCategory.type === "boolean") {
            let isBooleanValid = true;
            const errorString = LanguageUtil.getString(languageId, "log.value.errors.INVALID_BOOLEAN");
            
            if (typeof value === "string") {
                if (value !== "true" && value !== "false")
                    isBooleanValid = false;
            }
            else if (typeof value !== "boolean") {
                isBooleanValid = false;
            }

            if (isBooleanValid == false)
                return ResponseUtil.sendApiResponse(res, 400, errorString);
        }
        else if (logCategory.type === "number") {
            let isNumberValid = true;
            const errorString = LanguageUtil.getString(languageId, "log.value.errors.INVALID_NUMBER");
            
            if (typeof value === "number") {
                value += "";
            }

            const regex = /[0-9]$/;
            if (regex.test(value) == false)
                isNumberValid = false;

            if (isNumberValid == false)
                return ResponseUtil.sendApiResponse(res, 400, errorString);
        }
    }

    if (time != null) {
        time = Number(time);
        req.body.time = time;

        const timeValidationResult = await ValidatorUtil.checkUnixTimestamp(time);
        
        if (timeValidationResult !== "OK") {
            let timeErrorString;

            if (timeValidationResult === "INVALID")
                timeErrorString = LanguageUtil.getString(languageId, "log.time.errors.INVALID");

            return ResponseUtil.sendApiResponse(res, 400, timeErrorString);
        }
    }

    if (pictureBuffer != null) {
        const pictureValidationResult = await ValidatorUtil.checkImageFileValidityAsync(pictureBuffer);
        
        if (pictureValidationResult !== "OK") {
            let pictureErrorString;

            if (pictureValidationResult === "TOO_BIG")
                pictureErrorString = LanguageUtil.getString(languageId, "log.picture.errors.TOO_BIG");
            if (pictureValidationResult === "NOT_SUPPORTED")
                pictureErrorString = LanguageUtil.getString(languageId, "log.picture.errors.NOT_SUPPORTED");

            return ResponseUtil.sendApiResponse(res, 400, pictureErrorString);
        }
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
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "log.errors.LOG_CATEGORY_ID_NOT_FOUND").replace("{0}", String(logCategoryId)));
        }
    }
    if (reportId != null) {
        if (await ReportService.doesReportExist(reportId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "report.errors.REPORT_NOT_FOUND"));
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
