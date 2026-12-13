const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const LogCategoryMiddleware = require("../middlewares/logCategory.middleware");

const LogCategoryController = require("../controllers/logCategory.controller");

// GET
Routes.getMapping("/api/log-category",
    LogCategoryController.find
);
Routes.getMapping("/api/log-category/:logCategoryId",
    LogCategoryController.findByLogCategoryId
);

// POST
Routes.postMapping("/api/log-category",
    MainMiddleware.accessAsAdmin,
    LogCategoryMiddleware.checkRequiredFields,
    LogCategoryMiddleware.checkValidity,
    LogCategoryController.add
);

// PATCH
Routes.patchMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryMiddleware.checkValidity,
    LogCategoryMiddleware.checkExistence,
    LogCategoryController.updateInfo
);

// DELETE
Routes.deleteMapping("/api/log-category/:logCategoryId",
    MainMiddleware.accessAsAdmin,
    LogCategoryMiddleware.checkExistence,
    LogCategoryController.remove
);