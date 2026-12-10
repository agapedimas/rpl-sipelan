const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const SubmissionMiddleware = require("../middlewares/submission.middleware");
const AccountMiddleware = require("../middlewares/account.middleware");
const PageController = require("../controllers/page.http.controller");

Routes.getMapping("/submissions",
    MainMiddleware.viewAsCitizen,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("submissions", "citizen")
);
Routes.getMapping("/submissions/new",
    MainMiddleware.viewAsCitizen,
    AccountMiddleware.assignAccountInfo,
    SubmissionMiddleware.askNewSubmission,
    PageController.sendRenderedPage("submissions", "citizen")
);
Routes.getMapping("/officer/submissions",
    MainMiddleware.viewAsOfficer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("submissions", "officer")
);
Routes.getMapping("/volunteer/submissions",
    MainMiddleware.viewAsVolunteer,
    AccountMiddleware.assignAccountInfo,
    PageController.sendRenderedPage("submissions", "volunteer")
);