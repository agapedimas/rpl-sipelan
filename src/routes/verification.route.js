const Routes = require("../routes");

const PageController = require("../controllers/page.http.controller");
const VerificationController = require("../controllers/verification.controller");
const VerificationMiddleware = require("../middlewares/verification.middleware");
const MainMiddleware = require("../middlewares/main.http.middleware");


// pakai path variable berisi submissionId
Routes.getMapping("/api/verification/:submissionId",
    VerificationMiddleware.checkDistrictOrOwnerAccess,
    VerificationController.findBySubmissionId
);

// post form verification
Routes.postMapping("/api/verification/:submissionId",
    MainMiddleware.accessAsVolunteerOrOfficer,
    // Periksa input sebelum middleware memeriksa district dan duplikasi.
    VerificationMiddleware.validateVerificationInput,
    VerificationMiddleware.checkDistrictAccess,
    VerificationMiddleware.checkIsVerifiedBefore,
    VerificationController.add
);