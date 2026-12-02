const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");

const PageController = require("../controllers/page.http.controller");
const LogCategoryController = require("../controllers/logCategory.controller");
const DisasterTypeController = require("../controllers/disasterType.controller");

// Get track record types
Routes.getMapping("/api/log-category",
    LogCategoryController.findAll
);
Routes.getMapping("/api/log-category/:logCategoryId",
    LogCategoryController.findById
);

// Add track record types
Routes.postMapping("/api/log-category",
    MainMiddleware.accessAsAdmin,
    LogCategoryController.add
);

// Update track record types
Routes.patchMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryController.updateInfo
);

// Delete track record types
Routes.deleteMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeController.remove
);


// Frontend
Routes.getMapping("/admin/log-categories",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("log-categories", "admin")
)