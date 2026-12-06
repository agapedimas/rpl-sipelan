const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const PageController = require("../controllers/page.http.controller");

Routes.getMapping("/reports",
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "citizen")
);
Routes.getMapping("/officer/reports",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "officer")
);
Routes.getMapping("/volunteer/reports",
    MainMiddleware.viewAsVolunteer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("reports", "volunteer")
);