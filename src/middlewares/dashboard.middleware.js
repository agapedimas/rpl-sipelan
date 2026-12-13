const ResponseUtil = require("../utils/response.util");
const AccountService = require("../services/account.service");

/** @type {import("express").RequestHandler} */
async function redirectToDefaultRoleDashboardPage(req, res) {
    const accountId = req.session.accountId;
    const accountRole = await AccountService.getRole(accountId);

    if (accountRole == "officer")
        return res.redirect("/officer/reports");
    if (accountRole == "volunteer")
        return res.redirect("/volunteer/reports");
    if (accountRole == "admin")
        return res.redirect("/admin/officers");

    return res.redirect("/reports");
}

module.exports = {
    redirectToDefaultRoleDashboardPage
}