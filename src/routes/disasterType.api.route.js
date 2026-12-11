const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const DisasterTypeMiddleware = require("../middlewares/disasterType.middleware");

const DisasterTypeController = require("../controllers/disasterType.controller");

Routes.getMapping("/api/disaster-type",
    DisasterTypeController.find
);

Routes.getMapping("/api/disaster-type/:disasterTypeId",
    DisasterTypeController.findByDisasterTypeId
);

Routes.postMapping("/api/disaster-type",
    MainMiddleware.accessAsAdmin,
    DisasterTypeMiddleware.checkRequiredFields,
    DisasterTypeMiddleware.checkValidity,
    DisasterTypeController.add
);

Routes.patchMapping("/api/disaster-type/:disasterTypeId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeMiddleware.checkValidity,
    DisasterTypeMiddleware.checkExistence,
    DisasterTypeController.updateName
);

Routes.deleteMapping("/api/disaster-type/:disasterTypeId",
    MainMiddleware.accessAsAdmin,
    DisasterTypeMiddleware.checkExistence,
    DisasterTypeController.remove
);