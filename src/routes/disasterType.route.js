const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");

const PageController = require("../controllers/page.http.controller");
const DisasterTypeController = require("../controllers/disasterType.controller");

Routes.getMapping("/api/disaster-type",
    DisasterTypeController.find
);

Routes.getMapping("/api/disaster-type/active",
    DisasterTypeController.findActive
);

Routes.getMapping("/api/disaster-type/:disasterTypeId",
    DisasterTypeController.findByDisasterTypeId
);

Routes.postMapping("/api/disaster-type",
    MainMiddleware.accessAsAdmin,
    DisasterTypeController.add
);

Routes.patchMapping("/api/disaster-type/:disasterTypeId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeController.deactivate
);

Routes.deleteMapping("/api/disaster-type/:disasterTypeId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeController.remove
);

// Frontend
Routes.getMapping("/admin/disaster-types",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("disaster-types", "admin")
);