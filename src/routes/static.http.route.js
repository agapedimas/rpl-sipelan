const Routes = require("../routes");

const PageController = require("../controllers/page.http.controller");
const StaticController = require("../controllers/static.http.controller");

Routes.getMapping("/api/*", function(req, res, next) {
    return res.status(404).send();
});

Routes.getMapping("*", 
    StaticController.map, 
    StaticController.sendStaticFile, 
    PageController.sendErrorPage(404));