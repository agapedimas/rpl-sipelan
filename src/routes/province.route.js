const Routes = require("../routes");

const ProvinceController = require("../controllers/province.controller");
const ProvinceMiddleware = require("../middlewares/province.middleware");
const MainMiddleware = require("../middlewares/main.http.middleware");

Routes.getMapping("/api/province",
    ProvinceController.find
);

Routes.getMapping("/api/province/:provinceId",
    ProvinceController.findByProvinceId
);

Routes.postMapping("/api/province",
    MainMiddleware.accessAsAdmin,
    ProvinceMiddleware.checkRequiredFields,
    ProvinceMiddleware.checkValidity,
    ProvinceMiddleware.checkDuplicates,
    ProvinceController.add
);

Routes.postMapping("/api/province/bulk",
    MainMiddleware.accessAsAdmin,
    ProvinceMiddleware.checkRequiredFields,
    ProvinceMiddleware.checkValidity,
    ProvinceMiddleware.checkDuplicatesAndReturn,
    ProvinceController.add
);

Routes.patchMapping("/api/province/:provinceId",
    MainMiddleware.accessAsAdmin,
    ProvinceMiddleware.checkValidity,
    ProvinceMiddleware.checkExistence,
    ProvinceMiddleware.checkDuplicates,
    ProvinceController.updateInfo
);

Routes.deleteMapping("/api/province/:provinceId",
    MainMiddleware.accessAsAdmin,
    ProvinceMiddleware.checkExistence,
    ProvinceController.remove
);