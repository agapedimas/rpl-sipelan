const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const LogCategoryMiddleware = require("../middlewares/logCategory.middleware");

const LogCategoryController = require("../controllers/logCategory.controller");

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
    LogCategoryMiddleware.checkRequiredFields,
    LogCategoryMiddleware.checkValidity,
    LogCategoryController.add
);

// Update track record types
Routes.patchMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryMiddleware.checkValidity,
    LogCategoryMiddleware.checkExistence,
    LogCategoryController.updateInfo
);

// Delete track record types
Routes.deleteMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryMiddleware.checkExistence,
    LogCategoryController.remove
);