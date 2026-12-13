const Account = require("../models/account.model");
const AccountService = require("../services/account.service");
const AuthenticationService = require("../services/authentication.service");

const PageController = require("../controllers/page.http.controller");
const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");

/**
 * Check for requester role to view pages
 * @param { typeof Account.prototype.role } allowedRole 
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 */
async function viewAs(allowedRole, req, res, next) {
    const authenticationId = req.session.authenticationId;

    if (await AuthenticationService.isSignedIn(authenticationId) === false)
        return res.redirect("/signin");

    // Check if account still exists
    const accountId = req.session.accountId;
    const account = await AccountService.findByAccountId(accountId);

    // If Account is deleted but Authentication ID still saved on 
    // client's browser, sign it out.
    if (account == null) {
        await AuthenticationService.signOut(authenticationId);
        return res.redirect("/signin");
    }

    const accountRole = await AccountService.getRole(accountId);

    if (accountRole === allowedRole)
        return next();
    else
        return PageController.sendErrorPage(403)(req, res, next);
}

/**
 * Check for requester role to access or modify data
 * @param { Array<typeof Account.prototype.role> } allowedRoles 
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 */
async function accessAs(allowedRoles, req, res, next) {
    const authenticationId = req.session.authenticationId;

    if (await AuthenticationService.isSignedIn(authenticationId) === false)
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.SIGN_IN_REQUIRED"));

    // Check if account still exists
    const accountId = req.session.accountId;
    const account = await AccountService.findByAccountId(accountId);

    // If Account is deleted but Authentication ID still saved on 
    // client's browser, sign it out.
    if (account == null) {
        await AuthenticationService.signOut(authenticationId);
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.SIGN_IN_REQUIRED"));
    }

    if (allowedRoles.includes(account.role))
        return next();
    else
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.ACCESS_FORBIDDEN"));
}



/** @type {import("express").RequestHandler} */
async function viewAsCitizen(req, res, next) {
    return viewAs("citizen", req, res, next);
}
/** @type {import("express").RequestHandler} */
async function viewAsVolunteer(req, res, next) {
    return viewAs("volunteer", req, res, next);
}
/** @type {import("express").RequestHandler} */
async function viewAsOfficer(req, res, next) {
    return viewAs("officer", req, res, next);
}
/** @type {import("express").RequestHandler} */
async function viewAsAdmin(req, res, next) {
    return viewAs("admin", req, res, next);
}



/** @type {import("express").RequestHandler} */
async function accessAsCitizen(req, res, next) {
    return accessAs(["citizen"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsVolunteer(req, res, next) {
    return accessAs(["volunteer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsOfficer(req, res, next) {
    return accessAs(["officer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsAdmin(req, res, next) {
    return accessAs(["admin"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsAdminOrOfficer(req, res, next) {
    return accessAs(["admin", "officer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsVolunteerOrOfficer(req, res, next) {
    return accessAs(["volunteer", "officer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsCitizenOrOfficer(req, res, next) {
    return accessAs(["citizen", "officer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsCitizenOrVolunteerOrOfficer(req, res, next) {
    return accessAs(["citizen", "volunteer", "officer"], req, res, next);
}
/** @type {import("express").RequestHandler} */
async function accessAsVolunteerOrOfficerOrAdmin(req, res, next) {
    return accessAs(["volunteer", "officer", "admin"], req, res, next);
}
/** 
 * Manage their own data
 * @type {import("express").RequestHandler} 
 */
async function accessTheirOwn(req, res, next) {
    const requestedAccountId = req.params.accountId;
    if (requestedAccountId == null)
        throw new Error("Account ID should be specified on path, e.g. '/api/dataABC/:accountId'.");


    const authenticationId = req.session.authenticationId;

    if (await AuthenticationService.isSignedIn(authenticationId) === false)
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.SIGN_IN_REQUIRED"));

    // Check if account still exists
    const sessionAccountId = req.session.accountId;
    const account = await AccountService.findByAccountId(sessionAccountId);

    // If Account is deleted but Authentication ID still saved on 
    // client's browser, sign it out.
    if (account == null) {
        await AuthenticationService.signOut(authenticationId);
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.SIGN_IN_REQUIRED"));
    }
    
    if (sessionAccountId == requestedAccountId)
        return next();
    else
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "authentication.errors.ACCESS_FORBIDDEN"));
}




module.exports = {
    viewAsCitizen, viewAsVolunteer, viewAsOfficer, viewAsAdmin,
    accessAsCitizen, accessAsVolunteer, accessAsOfficer, accessAsAdmin, accessTheirOwn,
    accessAsAdminOrOfficer,
    accessAsVolunteerOrOfficer,
    accessAsCitizenOrOfficer,
    accessAsCitizenOrVolunteerOrOfficer, 
    accessAsVolunteerOrOfficerOrAdmin
}