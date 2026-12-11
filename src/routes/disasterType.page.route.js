const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");

const PageController = require("../controllers/page.http.controller");

Routes.getMapping("/admin/disaster-types",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("disaster-types", "admin")
);