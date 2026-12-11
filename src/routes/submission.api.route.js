const Routes = require("../routes");

const MainMiddleware = require("../middlewares/main.http.middleware");
const SubmissionMiddleware = require("../middlewares/submission.middleware");
const SubmissionController = require("../controllers/submission.controller");

// Get Submission data
Routes.getMapping("/api/submission/",
    MainMiddleware.accessAsVolunteerOrOfficer,
    SubmissionMiddleware.checkDistrictAccess,
    SubmissionController.find
);

Routes.getMapping("/api/submission/my",
    MainMiddleware.accessAsCitizen,
    SubmissionController.findAllByCitizenId
);

Routes.getMapping("/api/submission/consolidate",
    MainMiddleware.accessAsOfficer,
    SubmissionController.findAllForConsolidationByDistrictIdAndDisasterTypeId
);

Routes.getMapping("/api/submission/:submissionId/picture",
    SubmissionMiddleware.checkExistence,
    SubmissionController.getPicture
);

Routes.getMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    SubmissionMiddleware.checkExistence,
    SubmissionController.findBySubmissionId
);

// Add Submission
Routes.postMapping("/api/submission",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkRequiredFields,
    SubmissionMiddleware.checkValidity,
    SubmissionMiddleware.checkExistence,
    SubmissionController.add
);

// Update Submission information
Routes.patchMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkUpdateFields,
    SubmissionMiddleware.checkValidity,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionMiddleware.checkEditAccess,
    SubmissionController.updateInfo
);
Routes.patchMapping("/api/submission/:submissionId/archive",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionController.archive
);
Routes.patchMapping("/api/submission/:submissionId/unarchive",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionController.unarchive
);
Routes.patchMapping("/api/submission/:submissionId/cancel",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionController.cancel
);
Routes.patchMapping("/api/submission/:submissionId/addToReport",
    MainMiddleware.accessAsOfficer,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkDuplicates,
    SubmissionMiddleware.checkDistrictAccess,
    SubmissionController.addSubmissionToReport
);
Routes.patchMapping("/api/submission/:submissionId/removeFromReport",
    MainMiddleware.accessAsOfficer,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkDistrictAccess,
    SubmissionController.removeSubmissionFromReport
);

// Cancel Submission
Routes.deleteMapping("/api/submission/:submissionId",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionMiddleware.checkEditAccess,
    SubmissionController.cancel
);

// Manage Submission picture
Routes.postMapping("/api/submission/:submissionId/picture",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionMiddleware.checkEditAccess,
    SubmissionMiddleware.checkValidity,
    SubmissionController.setPicture
);

Routes.deleteMapping("/api/submission/:submissionId/picture",
    MainMiddleware.accessAsCitizen,
    SubmissionMiddleware.checkExistence,
    SubmissionMiddleware.checkOwnershipAccess,
    SubmissionMiddleware.checkEditAccess,
    SubmissionController.removePicture
);