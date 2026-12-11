const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");

const AccountService = require("../services/account.service");
const SubmissionService = require("../services/submission.service");
const ReportService = require("../services/report.service");
const VerificationService = require("../services/verification.service");
const DistrictService = require("../services/district.service");
const DisasterTypeService = require("../services/disasterType.service");

/**
 * Cek apakah citizen bisa akses distrik yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const { submissionId } = req.params;
    const accountId = req.session.accountId;
    let districtId;
    
    if (submissionId)
        districtId = await SubmissionService.getDistrictId(submissionId);
    else 
        districtId = req.query.districtId ?? req.body.districtId;

    const account = await AccountService.findByAccountId(accountId);

    if (account == null)
        return ResponseUtil.sendApiResponse(res, 403, "Account is not found.");

    if (String(account.districtId) !== String(districtId))
        return ResponseUtil.sendApiResponse(res, 403, "You do not have access to this district.");

    return next();
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId } = req.body;

    if (ValidatorUtil.areFieldsEmpty([description, districtId, disasterTypeId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, "Description, District ID, and Disaster Type ID are required.");
    }

    return next();
}

// Memastikan update memiliki setidaknya satu field yang valid.
async function checkUpdateFields(req, res, next) {
    const { description, districtId, disasterTypeId } = req.body ?? {};

    const hasAnyField = [
        description,
        districtId,
        disasterTypeId
    ].some(value => value !== undefined && value !== null);

    if (!hasAnyField) {
        return ResponseUtil.sendApiResponse(res, 422, "At least one field must be provided.");
    }

    if (typeof description === "string" && description.trim() === "") {
        return ResponseUtil.sendApiResponse(res, 422, "Description cannot be empty.");
    }

    return next();
}

/** 
 * Make sure given Title, Description, and Submission IDs is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId } = req.body;
    let pictureBuffer = req.files?.file?.data;

    if (description != null) {
        if (typeof description !== "string")
                return ResponseUtil.sendApiResponse(res, 400, "Description must be a string.");
    }

    if (pictureBuffer != null) {
        if (pictureBuffer.length > 3_000_000)
            return ResponseUtil.sendApiResponse(res, 400, "File size should not exceed 3 MB.");
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId, reportId } = req.body;

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "District with id '" + districtId + "' is not found.");
        }
    }

    if (disasterTypeId != null) {
        if (await DisasterTypeService.doesDisasterTypeExist(disasterTypeId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Disaster type with id '" + disasterTypeId + "' is not found.");
        }
    }

    if (reportId != null) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);

        // Only Officers can accesss archived reports
        if (accountRole == "officer") {
            if (await ReportService.doesReportExist(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, "Report with id '" + reportId + "' is not found.");
            }
        }
        else {
            if (await ReportService.doesReportExistOrNotArchived(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, "Report with id '" + reportId + "' is not found.");
            }
        }
    }

    if (submissionId != null) {
        if (await SubmissionService.doesSubmissionExist(submissionId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Submission is not found.");
        }

        if (await SubmissionService.isSubmissionArchived(submissionId) === true || await VerificationService.isSubmissionVerified(submissionId) === false) {
            const accountId = req.session.accountId;
            const accountRole = await AccountService.getRole(accountId);
            const submissionOwnerId = await SubmissionService.getCitizenId(submissionId);
            
            // Only Officers, Volunteers, and submission's owner can access archived or unverified submissions
            if (["officer", "volunteer"].includes(accountRole) === false && submissionOwnerId !== accountId) {
                return ResponseUtil.sendApiResponse(res, 400, "Submission is not found.");
            }
        }
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkDuplicates(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId, reportId } = req.body;

    if (reportId != null && submissionId != null) {
        if (await SubmissionService.isSubmissionAlreadyAddedToReport(submissionId, reportId) == true) {
                return ResponseUtil.sendApiResponse(res, 409, "This submission is already added to that report.");
        }
    }

    return next();
}

/**
 * Cek apakah peng request bisa akses submisi yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkOwnershipAccess(req, res, next) {
    const accountId = req.session.accountId;
    const { submissionId } = req.params;

    const citizenId = await SubmissionService.getCitizenId(submissionId);

    if (citizenId !== accountId)
        return ResponseUtil.sendApiResponse(res, 403, "You do not own this submission.");

    return next();
}

/**
 * Cek apakah peng request bisa akses submisi yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkEditAccess(req, res, next) {
    const { submissionId } = req.params;

    if (await SubmissionService.isSubmissionArchived(submissionId) === true)
        return ResponseUtil.sendApiResponse(res, 400, "Archived submission cannot be updated.");

    if (await VerificationService.isSubmissionVerifiedOrRejected(submissionId) === true)
        return ResponseUtil.sendApiResponse(res, 400, "Verified or rejected submission cannot be updated.");

    return next();
}

module.exports = {
    checkDistrictAccess,
    checkRequiredFields,
    checkUpdateFields,
    checkValidity,
    checkDuplicates,
    checkExistence,
    checkOwnershipAccess,
    checkEditAccess
};
