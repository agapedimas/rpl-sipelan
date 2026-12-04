const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const ReportMiddleware = require("../middlewares/report.middleware");

const PageController = require("../controllers/page.http.controller");
const ReportController = require("../controllers/report.controller");

// GET
Routes.getMapping("/api/reports",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAll
);

Routes.getMapping("/api/reports/disaster/:disasterTypeId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAllByDisasterTypeId
);

Routes.getMapping("/api/reports/archive",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAllByIsArchivedStatus
);

Routes.getMapping("/api/reports/time",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findAllByTime
);

Routes.getMapping("/api/reports/:reportId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.findByReportId
);

// POST
Routes.postMapping("/api/reports",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    // Validasi sebelum controller membuat report dan relasi submission.
    ReportMiddleware.validateReportStatus,
    ReportController.add
);

// PUT
Routes.putMapping("/api/reports/:reportId/archive",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateIsArchived
);

Routes.putMapping("/api/reports/:reportId/status",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.validateReportStatus,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateStatus
);

Routes.putMapping("/api/reports/:reportId/description",
    MainMiddleware.accessAsVolunteerOrOfficer,
    ReportMiddleware.checkAccessDistrict,
    ReportController.updateDescription
);

// DELETE
Routes.deleteMapping("/api/reports/:reportId",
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