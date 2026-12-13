const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const ValidatorUtil = require("../utils/validator.util");

const AccountService = require("../services/account.service");
const ReportService = require("../services/report.service");
const SubmissionService = require("../services/submission.service");
const DistrictService = require("../services/district.service");
const DisasterTypeService = require("../services/disasterType.service");

/**
 * Menyediakan districtId untuk Controller.
 * MainMiddleware harus memastikan session sudah valid.
 *
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const { reportId } = req.params;
    const accountId = req.session.accountId;
    let districtId;
    
    if (reportId)
        districtId = await ReportService.getDistrictId(reportId);
    else 
        districtId = req.query.districtId ?? req.body.districtId;

    const account = await AccountService.findByAccountId(accountId);

    if (account == null)
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "account.errors.ACCOUNT_NOT_FOUND"));

    if (String(account.districtId) !== String(districtId))
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "report.errors.DISTRICT_ACCESS_FORBIDDEN"));

    return next();
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (ValidatorUtil.areFieldsEmpty([title, description, status, disasterTypeId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "report.errors.REPORT_FIELDS_REQUIRED"));
    }

    return next();
}
/** 
 * Make sure given Title, Description, and Submission IDs is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (title != null) {
        if (title.length > 255)
            return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "report.errors.REPORT_TITLE_TOO_LONG"));
    }

    if (description != null) {
        // Should validate description?
    }

    if (status != null) {
        if (!["closed", "handlingRequired", "noHandlingRequired"].includes(status)) {
            return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "report.errors.INVALID_REPORT_STATUS"));
        }
    }
    
    if (submissionIds != null) {
        if (Array.isArray(submissionIds) == false)
            submissionIds = String(submissionIds).split(",").filter(o => o !== "").map(Number);
        
        submissionIds = [...submissionIds];
        
        req.body.submissionIds = submissionIds;
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "domicile.errors.DISTRICT_NOT_FOUND").replace("{0}", String(districtId)));
        }
    }

    if (disasterTypeId != null) {
        if (await DisasterTypeService.doesDisasterTypeExist(disasterTypeId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "disaster_type.errors.DISASTER_TYPE_ID_NOT_FOUND").replace("{0}", String(disasterTypeId)));
        }
    }

    if (reportId != null) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);

        // Only Officers can accesss archived reports
        if (accountRole == "officer") {
            if (await ReportService.doesReportExist(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "report.errors.REPORT_NOT_FOUND"));
            }
        }
        else {
            if (await ReportService.doesReportExistOrNotArchived(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "report.errors.REPORT_NOT_FOUND"));
            }
        }
    }
    
    if (submissionIds != null) {
        for (const submissionId of submissionIds) {
            if (await SubmissionService.doesSubmissionExist(submissionId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "submission.errors.SUBMISSION_ID_NOT_FOUND").replace("{0}", String(submissionId)));
            }
        }
    }

    return next();
}

/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function assignReportInfo(req, res, next) {
    const { reportId } = req.params;
    const report = await ReportService.findByReportId(reportId);
    
    // Only officers can view archived reports
    if (report?.isArchived === true) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);
        if (accountRole !== "offier")
            return next();
    }

    res.locals.report = report;
    return next();
}

module.exports = {
    checkDistrictAccess,
    checkRequiredFields,
    checkValidity,
    checkExistence,
    assignReportInfo
};
