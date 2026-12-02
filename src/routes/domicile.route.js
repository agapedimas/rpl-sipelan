const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");

const PageController = require("../controllers/page.http.controller");
const DomicileController = require("../controllers/domicile.controller");

Routes.getMapping("/api/domicile",
    DomicileController.find
);

Routes.getMapping("/api/domicile/:districtId",
    DomicileController.findByDistrictId
);

// Front end
Routes.getMapping("/admin/domiciles",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("domiciles", "admin")
)