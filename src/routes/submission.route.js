const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const SubmissionMiddleware = require("../middlewares/submission.middleware");
const SubmissionController = require("../controllers/submission.controller");

// Get Submission data
Routes.getMapping("/api/submission/",
    MainMiddleware.accessAsVolunteerOrOfficer,
    SubmissionMiddleware.checkDistrictAccess,
    SubmissionController.findAllByDistrictId
);

Routes.getMapping("/api/submission/my",
    MainMiddleware.accessAsCitizen,
    SubmissionController.findAllByCitizenId
);


Routes.getMapping("/api/submission/:submissionId/picture",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    SubmissionMiddleware.checkSubmissionAccess,
    SubmissionController.getPicture
);

Routes.getMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    SubmissionMiddleware.checkSubmissionAccess,
    SubmissionController.findBySubmissionId
);

Routes.getMapping("/api/submission/:submissionId/report",
    MainMiddleware.accessAsCitizenOrVolunteerOrOfficer,
    SubmissionMiddleware.checkSubmissionAccess,
    SubmissionController.getReport
);

// Add Submission
Routes.postMapping("/api/submission",
    MainMiddleware.accessAsCitizen,
    SubmissionController.add
);

// Update Submission information
Routes.patchMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkCitizenSubmissionModification,
    SubmissionController.updateInfo
);

// Cancel Submission
Routes.deleteMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkCitizenSubmissionModification,
    SubmissionController.cancel
);

// Manage Submission picture
Routes.postMapping("/api/submission/:submissionId/picture",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkCitizenSubmissionModification,
    SubmissionController.setPicture
);

Routes.deleteMapping("/api/submission/:submissionId/picture",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkCitizenSubmissionModification,
    SubmissionController.removePicture
);