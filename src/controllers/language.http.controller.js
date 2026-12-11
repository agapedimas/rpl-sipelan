const Language = require("../utils/language.util");
const ResponseUtil = require("../utils/response.util");

/** @type {import("express").RequestHandler} */
function setLanguage(req, res, next) {
    if (Language.SUPPORTED_LANGUAGES.includes(req.params.languageId)) {
        req.session.languageId = req.params.languageId;
        return ResponseUtil.sendApiResponse(res, 200);
    }
    else {
        return ResponseUtil.sendApiResponse(res, 404, "Language is not available.");
    }
}

module.exports = {
    setLanguage
}