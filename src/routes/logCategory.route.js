const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");

const PageController = require("../controllers/page.http.controller");
const LogCategoryController = require("../controllers/logCategory.controller");

// GET
Routes.getMapping("/api/log-category",
    LogCategoryController.findAll
);
Routes.getMapping("/api/log-category/:logCategoryId",
    LogCategoryController.findById
);

// POST
Routes.postMapping("/api/log-category",
    MainMiddleware.accessAsAdmin,
    LogCategoryController.add
);

// PATCH
Routes.patchMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryController.updateInfo
);

// DELETE
Routes.deleteMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryController.remove
);


// Frontend
Routes.getMapping("/admin/log-categories",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("log-categories", "admin")
)