const {
    test,
    assert,
    getRequest
} = require("./main.test");

const NON_EXISTENT_ID = 4294967295;

test("Domicile API", async function(t) {

    let selectedDomicile = null;
    let selectedDomicileDetail = null;

    // Menguji pengambilan seluruh data Domicile.
    await t.test("GET all domiciles", async function() {
        const response = await getRequest("/api/domicile");

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.domiciles));

        for (const domicile of result.data.domiciles) {
            assert.ok(domicile.districtId != null);
            assert.ok(domicile.cityId != null);
            assert.ok(domicile.provinceId != null);

            assert.equal(typeof domicile.districtName, "string");
            assert.equal(typeof domicile.cityName, "string");
            assert.equal(typeof domicile.provinceName, "string");
            assert.equal(typeof domicile.postalCode, "string");
            assert.equal(typeof domicile.displayName, "string");
        }

        if (result.data.domiciles.length > 0) {
            selectedDomicile = result.data.domiciles[0];
        }
    });

    // Menguji pengambilan Domicile berdasarkan City ID.
    await t.test("GET domiciles by city ID", async function(t) {
        if (selectedDomicile == null) {
            return t.skip("Belum ada data Domicile.");
        }

        const selectedCityId = selectedDomicile.cityId;

        const response = await getRequest(
            `/api/domicile?cityId=${selectedCityId}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.domiciles));

        for (const domicile of result.data.domiciles) {
            assert.equal(
                String(domicile.cityId),
                String(selectedCityId)
            );
        }
    });

    // Menguji pengambilan detail Domicile berdasarkan District ID.
    await t.test("GET domicile by district ID", async function(t) {
        if (selectedDomicile == null) {
            return t.skip("Belum ada data Domicile.");
        }

        const response = await getRequest(
            `/api/domicile/${selectedDomicile.districtId}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(result.data.domicile != null);

        selectedDomicileDetail = result.data.domicile;

        assert.equal(
            String(selectedDomicileDetail.districtId),
            String(selectedDomicile.districtId)
        );

        assert.equal(
            String(selectedDomicileDetail.cityId),
            String(selectedDomicile.cityId)
        );

        assert.equal(
            String(selectedDomicileDetail.provinceId),
            String(selectedDomicile.provinceId)
        );

        assert.equal(
            selectedDomicileDetail.districtName,
            selectedDomicile.districtName
        );

        assert.equal(
            selectedDomicileDetail.cityName,
            selectedDomicile.cityName
        );

        assert.equal(
            selectedDomicileDetail.provinceName,
            selectedDomicile.provinceName
        );

        assert.equal(
            selectedDomicileDetail.postalCode,
            selectedDomicile.postalCode
        );

        assert.equal(
            selectedDomicileDetail.displayName,
            selectedDomicile.displayName
        );
    });

    // Menguji respons ketika District ID tidak ditemukan.
    await t.test("GET domicile returns null for non-existent district ID", async function() {
        const response = await getRequest(
            `/api/domicile/${NON_EXISTENT_ID}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.equal(result.data.domicile, null);
    });

    // Menguji apakah objek District memiliki relasi dan atribut yang benar.
    await t.test("Domicile has correct District relation", async function(t) {
        if (selectedDomicileDetail == null) {
            return t.skip("Detail Domicile belum berhasil diambil.");
        }

        const domicile = selectedDomicileDetail;
        const district = domicile.district;

        assert.ok(district != null);

        assert.equal(
            String(district.id),
            String(domicile.districtId)
        );

        assert.equal(
            String(district.cityId),
            String(domicile.cityId)
        );

        assert.equal(
            district.name,
            domicile.districtName
        );

        assert.equal(
            district.postalCode,
            domicile.postalCode
        );
    });

    // Menguji apakah objek City memiliki relasi dan atribut yang benar.
    await t.test("Domicile has correct City relation", async function(t) {
        if (selectedDomicileDetail == null) {
            return t.skip("Detail Domicile belum berhasil diambil.");
        }

        const domicile = selectedDomicileDetail;
        const city = domicile.city;

        assert.ok(city != null);

        assert.equal(
            String(city.id),
            String(domicile.cityId)
        );

        assert.equal(
            String(city.provinceId),
            String(domicile.provinceId)
        );

        assert.equal(
            city.name,
            domicile.cityName
        );
    });

    // Menguji apakah objek Province memiliki atribut yang benar.
    await t.test("Domicile has correct Province relation", async function(t) {
        if (selectedDomicileDetail == null) {
            return t.skip("Detail Domicile belum berhasil diambil.");
        }

        const domicile = selectedDomicileDetail;
        const province = domicile.province;

        assert.ok(province != null);

        assert.equal(
            String(province.id),
            String(domicile.provinceId)
        );

        assert.equal(
            province.name,
            domicile.provinceName
        );
    });

});