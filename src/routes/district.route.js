const Routes = require("../routes");

const AccountController = require("../controllers/account.controller");
const DistrictController = require("../controllers/district.controller");
const DistrictMiddleware = require("../middlewares/district.middleware");
const MainMiddleware = require("../middlewares/main.http.middleware");

Routes.getMapping("/api/district",
    DistrictController.find
);

Routes.getMapping("/api/district/:districtId",
    DistrictMiddleware.checkExistence,
    DistrictController.findByDistrictId
);

Routes.postMapping("/api/district",
    MainMiddleware.accessAsAdmin,
    DistrictMiddleware.checkRequiredFields,
    DistrictMiddleware.checkValidity,
    DistrictMiddleware.checkExistence,
    DistrictMiddleware.checkDuplicates,
    DistrictController.add
);

Routes.patchMapping("/api/district/:districtId",
    MainMiddleware.accessAsAdmin,
    DistrictMiddleware.checkValidity,
    DistrictMiddleware.checkExistence,
    DistrictMiddleware.checkDuplicates,
    DistrictController.updateInfo
);

Routes.deleteMapping("/api/district/:districtId",
    MainMiddleware.accessAsAdmin,
    DistrictMiddleware.checkExistence,
    DistrictController.remove
);