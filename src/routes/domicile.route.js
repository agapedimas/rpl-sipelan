const Routes = require("../routes");

const PageController = require("../controllers/page.http.controller");
const DomicileController = require("../controllers/domicile.controller");
const MainMiddleware = require("../middlewares/main.http.middleware");

Routes.getMapping("/api/domicile",
    DomicileController.find
);

Routes.getMapping("/api/domicile/:districtId",
    DomicileController.findByDistrictId
);

// Front end
Routes.getMapping("/admin/domiciles",
    MainMiddleware.viewAsAdmin,
    PageController.sendRenderedPage("domiciles", "admin")
)