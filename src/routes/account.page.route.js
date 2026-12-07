const Routes = require("../routes");

const PageController = require("../controllers/page.http.controller");
const AccountMiddleware = require("../middlewares/account.middleware");
const MainMiddleware = require("../middlewares/main.http.middleware");

Routes.getMapping("/profile",
    MainMiddleware.viewAsCitizen,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("profile", "citizen"));

// Admin
Routes.getMapping("/admin/profile",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("profile", "admin"));
Routes.getMapping("/admin/officers",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("officers", "admin"));
Routes.getMapping("/admin/volunteers",
    MainMiddleware.viewAsAdmin,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("volunteers", "admin"));

// Officer
Routes.getMapping("/officer/profile",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("profile", "officer"));
Routes.getMapping("/officer/volunteers",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("volunteers", "officer"));

// Volunteer
Routes.getMapping("/volunteer/profile",
    MainMiddleware.viewAsVolunteer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("profile", "volunteer"));