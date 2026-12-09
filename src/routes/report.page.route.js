const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const ReportMiddleware = require("../middlewares/report.middleware");
const PageController = require("../controllers/page.http.controller");

Routes.getMapping("/reports",
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "citizen")
);
Routes.getMapping("/reports/:reportId",
    AccountMiddleware.assignAccountInfo,
    ReportMiddleware.assignReportInfo,
    PageController.sendRenderedPage("reports", "citizen")
);
Routes.getMapping("/officer/reports",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "officer")
);
Routes.getMapping("/officer/reports/:reportId",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    ReportMiddleware.assignReportInfo,
    PageController.sendRenderedPage("reports", "officer")
);
Routes.getMapping("/volunteer/reports",
    MainMiddleware.viewAsVolunteer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "volunteer")
);
Routes.getMapping("/volunteer/reports/:reportId",
    MainMiddleware.viewAsVolunteer,
    AccountMiddleware.assignAccountInfo,
    ReportMiddleware.assignReportInfo,
    PageController.sendRenderedPage("reports", "volunteer")
);