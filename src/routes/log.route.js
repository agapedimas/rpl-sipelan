const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const LogMiddleware = require("../middlewares/log.middleware");
const LogController = require("../controllers/log.controller");

// GET
Routes.getMapping("/api/log/:logId",
    LogController.findByLogId
);

Routes.getMapping("/api/log/report/:reportId",
    LogController.findAllByReportId
);

Routes.getMapping("/api/log/:logId/picture",
    LogController.getPicture
);

// POST
Routes.postMapping("/api/log/report/:reportId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    LogMiddleware.checkDistrictAccess,
    LogMiddleware.checkRequiredFields,
    LogMiddleware.checkValidity,
    LogController.add
);

// DELETE
Routes.deleteMapping("/api/log/:logId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    LogMiddleware.checkExistence,
    LogController.remove
);