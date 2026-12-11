const Routes = require("../routes");

const CityController = require("../controllers/city.controller");
const CityMiddleware = require("../middlewares/city.middleware");
const MainMiddleware = require("../middlewares/main.http.middleware");

Routes.getMapping("/api/city",
    CityController.find
);

Routes.getMapping("/api/city/:cityId",
    CityController.findByCityId
);

Routes.postMapping("/api/city",
    MainMiddleware.accessAsAdmin,
    CityMiddleware.checkRequiredFields,
    CityMiddleware.checkValidity,
    CityMiddleware.checkExistence,
    CityMiddleware.checkDuplicates,
    CityController.add
);

Routes.postMapping("/api/city/bulk",
    MainMiddleware.accessAsAdmin,
    CityMiddleware.checkRequiredFields,
    CityMiddleware.checkValidity,
    CityMiddleware.checkExistence,
    CityMiddleware.checkDuplicatesAndReturn,
    CityController.add
);

Routes.patchMapping("/api/city/:cityId",
    MainMiddleware.accessAsAdmin,
    CityMiddleware.checkValidity,
    CityMiddleware.checkExistence,
    CityMiddleware.checkDuplicates,
    CityController.updateInfo
);

Routes.deleteMapping("/api/city/:cityId",
    MainMiddleware.accessAsAdmin,
    CityMiddleware.checkExistence,
    CityController.remove
);