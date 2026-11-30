const Routes = require("../routes");
const PageController = require("../controllers/page.http.controller");
const DisasterTypeController = require("../controllers/disasterType.controller");
const MainMiddleware = require("../middlewares/main.http.middleware");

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

// Harusnya ada patch di sini untuk edit
// Routes.patchMapping("/api/disaster-type/:disasterTypeId")

Routes.deleteMapping("/api/disaster-type/:disasterTypeId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeController.remove
);

// Frontend
Routes.getMapping("/admin/disaster-types",
    MainMiddleware.viewAsAdmin,
    PageController.sendRenderedPage("disaster-types", "admin")
);