const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const ReportMiddleware = require("../middlewares/report.middleware");

const PageController = require("../controllers/page.http.controller");
const ReportController = require("../controllers/report.controller");

// GET
Routes.getMapping("/api/report",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAll
);

Routes.getMapping("/api/report/archive",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAllByIsArchivedStatus
);

Routes.getMapping("/api/report/time",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAllByTime
);

Routes.getMapping("/api/report/:reportId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findByReportId
);

// POST
Routes.postMapping("/api/report",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.add
);

// PUT
Routes.putMapping("/api/report/:reportId/archive",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateIsArchived
);

Routes.putMapping("/api/report/:reportId/status",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.validateReportStatus,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateStatus
);

Routes.putMapping("/api/report/:reportId/description",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateDescription
);

// DELETE
Routes.deleteMapping("/api/report/:reportId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.removeReport
);

// Frontend
Routes.getMapping("/reports",
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "citizen")
);
// Frontend
Routes.getMapping("/officer/reports",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "officer")
);