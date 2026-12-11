const path = require("path")

const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const AccountService = require("../services/account.service");
const AuthenticationService = require("../services/authentication.service");

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const { phone, name, districtId, role, nik } = req.body;

    const accountId = await AccountService.add(phone, name, districtId, role, nik);

    if (accountId != null)
        return ResponseUtil.sendApiResponse(res, 201, null, { accountId: accountId });
    else
        return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    const accountId = req.params.accountId;
    const { phone, name, districtId, role, nik } = req.body;

    const isSuccess = await AccountService.updateInfo(accountId, {
        phone: phone,
        name: name,
        districtId: districtId,
        nik: nik
    });

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
}

/** @type {import("express").RequestHandler} */
async function activate(req, res) {
    const accountId = req.params.accountId;

    const isSuccess = await AccountService.activate(accountId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
}

/** @type {import("express").RequestHandler} */
async function deactivate(req, res) {
    const accountId = req.params.accountId;

    const isSuccess = await AccountService.deactivate(accountId);

    // Sign out
    AuthenticationService.signOutAllSessions(accountId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const accountId = req.params.accountId;

    const isSuccess = await AccountService.remove(accountId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
}

/** @type {import("express").RequestHandler} */
async function getPicture(req, res) {
    const accountId = req.params.accountId;
    const pictureBuffer = await AccountService.getPicture(accountId);

    if (pictureBuffer != null) {
        res.header("Content-Type", "image/webp");
    
        return ResponseUtil.sendBufferResponse(res, pictureBuffer);
    }
    // Send placeholder profile picture if not available
    else {
        const defaultProfilePictureFilePath = path.resolve(__dirname, "../assets/profilePicture.webp");
        return ResponseUtil.sendFileResponse(res, defaultProfilePictureFilePath);
    }
}

/** @type {import("express").RequestHandler} */
async function setPicture(req, res) {
    const accountId = req.session.accountId;
    const pictureBuffer = req.files.file.data;

    if (pictureBuffer != null) {
        // Make sure the file size is not beyond limit,
        // which is 3 MB at maximum
        if (pictureBuffer.length > 3_000_000)
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "general.errors.file_too_large"));
        
        const isSuccess = await AccountService.setPicture(accountId, pictureBuffer);
        if (isSuccess)
            return ResponseUtil.sendApiResponse(res, 201);
        else
            return ResponseUtil.sendApiResponse(res, 500, ResponseUtil.getLocalizedMessage(req, "general.errors.internal_error"));
    }
    else {
        return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "general.errors.no_files"));
    }
}

/** @type {import("express").RequestHandler} */
async function removePicture(req, res) {
    const accountId = req.session.accountId;
    await AccountService.removePicture(accountId);
    return ResponseUtil.sendApiResponse(res, 200);
}

/** @type {import("express").RequestHandler} */
async function findByAccountId(req, res) {
    const accountId = req.params.accountId;
    const account = await AccountService.findByAccountId(accountId);
    return ResponseUtil.sendApiResponse(res, 200, null, { account });
}

/** @type {import("express").RequestHandler} */
async function findAllOfficers(req, res) {
    // Allows admins to filter officers by query and district id
    const { query, districtId } = req.query;
    let accounts;
    
    if (!districtId)
        accounts = await AccountService.findAllByRole("officer", query);
    else
        accounts = await AccountService.findAllByRoleAndDistrictId("officer", districtId, query);

    return ResponseUtil.sendApiResponse(res, 200, null, { accounts });
}

/** @type {import("express").RequestHandler} */
async function findAllVolunteers(req, res) {
    // Allows admins to filter volunteers by query and district id
    const { query, districtId } = req.query;
    let accounts;

    if (!districtId)
        accounts = await AccountService.findAllByRole("volunteer", query);
    else
        accounts = await AccountService.findAllByRoleAndDistrictId("volunteer", districtId, query);

    return ResponseUtil.sendApiResponse(res, 200, null, { accounts });
}

/** @type {import("express").RequestHandler} */
async function findAllVolunteersByDistrictId(req, res) {
    // Allows officers to get volunteers on their district only
    const { query } = req.query;

    const accountId = req.session.accountId;
    const districtId = await AccountService.getDistrictId(accountId);
    const accounts = await AccountService.findAllByRoleAndDistrictId("volunteer", districtId, query);
    return ResponseUtil.sendApiResponse(res, 200, null, { accounts });
}

module.exports = {
    add,
    updateInfo,
    remove,
    activate, deactivate,
    getPicture, setPicture, removePicture,
    findAllOfficers, findAllVolunteers, findAllVolunteersByDistrictId
}