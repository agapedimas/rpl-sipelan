const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const ReportMiddleware = require("../middlewares/report.middleware");
const ReportController = require("../controllers/report.controller");
const SubmissionController = require("../controllers/submission.controller");

// GET
Routes.getMapping("/api/report",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    ReportController.find
);
Routes.getMapping("/api/report/:reportId",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    ReportController.findByReportId
);
Routes.getMapping("/api/report/:reportId/submission",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    SubmissionController.findAllByReportId
);

// POST
Routes.postMapping("/api/report",
    MainMiddleware.accessAsOfficer,
    ReportMiddleware.checkDistrictAccess,
    ReportMiddleware.checkRequiredFields,
    ReportMiddleware.checkValidity,
    ReportMiddleware.checkExistence,
    ReportController.add
);

// Patch
Routes.patchMapping("/api/report/:reportId/archive",
    MainMiddleware.accessAsOfficer,
    ReportMiddleware.checkDistrictAccess,
    ReportMiddleware.checkExistence,
    ReportController.archive
);

Routes.patchMapping("/api/report/:reportId/unarchive",
    MainMiddleware.accessAsOfficer,
    ReportMiddleware.checkDistrictAccess,
    ReportMiddleware.checkExistence,
    ReportController.unarchive
);

Routes.patchMapping("/api/report/:reportId",
    MainMiddleware.accessAsOfficer,
    ReportMiddleware.checkValidity,
    ReportMiddleware.checkExistence,
    ReportController.updateInfo
);

// DELETE
Routes.deleteMapping("/api/report/:reportId",
    MainMiddleware.accessAsOfficer,
    ReportMiddleware.checkDistrictAccess,
    ReportController.remove
);

// Manage Report picture
Routes.getMapping("/api/report/:reportId/picture",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    ReportController.getPicture
);