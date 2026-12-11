const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
    deleteRequest
} = require("./main.test");

const adminCookie = process.env.TEST_ADMIN_COOKIE;
const citizenCookie = process.env.TEST_CITIZEN_COOKIE;
const officerCookie = process.env.TEST_OFFICER_COOKIE;

const adminOptions = adminCookie
    ? { headers: { cookie: adminCookie } }
    : null;

const citizenOptions = citizenCookie
    ? { headers: { cookie: citizenCookie } }
    : null;

const officerOptions = officerCookie
    ? { headers: { cookie: officerCookie } }
    : null;

const NON_EXISTENT_ID = 4294967295;

const uniqueDigits = Date.now().toString().slice(-10);
const officerPhone = `+62${uniqueDigits}`;
const volunteerPhone = `+62${(Number(uniqueDigits) + 1).toString().slice(-10)}`;

const officerName = "Officer Uji Otomatis";
const updatedOfficerName = "Officer Uji Revisi";
const volunteerName = "Volunteer Uji Otomatis";
const updatedVolunteerName = "Volunteer Uji Revisi";

test("Account Management API", async function(t) {

    let selectedDistrictId = null;
    let createdOfficerId = null;
    let createdVolunteerId = null;

    // Mengambil District yang valid untuk kebutuhan pembuatan akun.
    await t.test("GET District reference for account creation", async function(t) {
        const response = await getRequest("/api/domicile");

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.domiciles));

        if (result.data.domiciles.length === 0) {
            return t.skip("Belum ada data District.");
        }

        selectedDistrictId = result.data.domiciles[0].districtId;

        assert.ok(selectedDistrictId != null);
    });

    // Daftar Officer hanya boleh diakses Admin.
    await t.test("GET officers requires Admin access", async function() {
        const response = await getRequest("/api/account/officer");

        assert.equal(response.status, 403);
    });

    await t.test("GET volunteers requires authentication", async function() {
        const response = await getRequest("/api/account/volunteer");

        assert.equal(response.status, 403);
    });

    if (citizenOptions != null) {

        await t.test("Citizen cannot view officer list", async function() {
            const response = await getRequest(
                "/api/account/officer",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });

        await t.test("Citizen cannot view volunteer list", async function() {
            const response = await getRequest(
                "/api/account/volunteer",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });

        await t.test("Citizen cannot create an Officer account", async function() {
            const response = await postRequest("/api/account/officer", {
                ...citizenOptions,
                body: {
                    phone: "+628111111111",
                    name: "Officer Akses Citizen",
                    districtId: 1
                }
            });

            assert.equal(response.status, 403);
        });

        await t.test("Citizen cannot create a Volunteer account", async function() {
            const response = await postRequest("/api/account/volunteer", {
                ...citizenOptions,
                body: {
                    phone: "+628111111112",
                    name: "Volunteer Akses Citizen",
                    districtId: 1
                }
            });

            assert.equal(response.status, 403);
        });

    } else {
        await t.test("Citizen is blocked from Account Management", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    if (officerOptions != null) {

        await t.test("Officer can view volunteers in their district", async function() {
            const response = await getRequest(
                "/api/account/volunteer",
                officerOptions
            );

            assert.equal(response.status, 200);

            const result = await response.json();

            assert.ok(Array.isArray(result.data.accounts));

            assert.ok(result.data.accounts.every(
                account => account.role === "volunteer"
            ));
        });

    } else {
        await t.test("Officer can view volunteers in their district", {
            skip: "TEST_OFFICER_COOKIE belum diisi."
        }, async function() {});
    }

    if (adminOptions == null) {
        await t.test("Admin account management operations", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        return;
    }

    // Admin dapat mengambil daftar Officer dan Volunteer.
    await t.test("Admin can view officers and volunteers", async function() {
        const officerResponse = await getRequest(
            "/api/account/officer",
            adminOptions
        );

        assert.equal(officerResponse.status, 200);

        const officerResult = await officerResponse.json();

        assert.ok(Array.isArray(officerResult.data.accounts));

        assert.ok(officerResult.data.accounts.every(
            account => account.role === "officer"
        ));

        const volunteerResponse = await getRequest(
            "/api/account/volunteer",
            adminOptions
        );

        assert.equal(volunteerResponse.status, 200);

        const volunteerResult = await volunteerResponse.json();

        assert.ok(Array.isArray(volunteerResult.data.accounts));

        assert.ok(volunteerResult.data.accounts.every(
            account => account.role === "volunteer"
        ));
    });

    // Validasi field wajib.
    await t.test("POST officer rejects missing required fields", async function() {
        const response = await postRequest("/api/account/officer", {
            ...adminOptions,
            body: {}
        });

        assert.equal(response.status, 422);
    });

    // Validasi nomor telepon.
    await t.test("POST officer rejects invalid phone number", async function() {
        const response = await postRequest("/api/account/officer", {
            ...adminOptions,
            body: {
                phone: "nomor-salah",
                name: "Officer Pengujian",
                districtId: selectedDistrictId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Validasi nama.
    await t.test("POST officer rejects invalid name", async function() {
        const response = await postRequest("/api/account/officer", {
            ...adminOptions,
            body: {
                phone: "+6281234567890",
                name: "Officer123",
                districtId: selectedDistrictId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Validasi NIK jika NIK diberikan.
    await t.test("POST officer rejects invalid NIK", async function() {
        const response = await postRequest("/api/account/officer", {
            ...adminOptions,
            body: {
                phone: "+6281234567891",
                name: "Officer Pengujian",
                districtId: selectedDistrictId ?? 1,
                nik: "12345"
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji apakah District yang tidak terdaftar ditolak.
    await t.test("POST officer rejects non-existent district ID", async function() {
        const response = await postRequest("/api/account/officer", {
            ...adminOptions,
            body: {
                phone: "+6281234567892",
                name: "Officer Pengujian",
                districtId: NON_EXISTENT_ID
            }
        });

        assert.equal(response.status, 400);
    });

    if (selectedDistrictId == null) {
        await t.test("Account creation and management", {
            skip: "Belum ada District untuk membuat akun uji."
        }, async function() {});

        return;
    }

    try {

        // Admin berhasil membuat akun Officer.
        await t.test("Admin can create an Officer account", async function() {
            const response = await postRequest("/api/account/officer", {
                ...adminOptions,
                body: {
                    phone: officerPhone,
                    name: officerName,
                    districtId: selectedDistrictId
                }
            });

            assert.equal(response.status, 201);

            const result = await response.json();

            createdOfficerId = result.data.accountId;

            assert.ok(createdOfficerId != null);
        });

        // Nomor telepon yang sudah digunakan tidak boleh dipakai akun lain.
        await t.test("POST officer rejects duplicate phone number", async function(t) {
            if (createdOfficerId == null) {
                return t.skip("Pembuatan akun Officer belum berhasil.");
            }

            const response = await postRequest("/api/account/officer", {
                ...adminOptions,
                body: {
                    phone: officerPhone,
                    name: "Officer Duplikat",
                    districtId: selectedDistrictId
                }
            });

            assert.equal(response.status, 409);
        });

        // Admin berhasil membuat akun Volunteer.
        await t.test("Admin can create a Volunteer account", async function() {
            const response = await postRequest("/api/account/volunteer", {
                ...adminOptions,
                body: {
                    phone: volunteerPhone,
                    name: volunteerName,
                    districtId: selectedDistrictId
                }
            });

            assert.equal(response.status, 201);

            const result = await response.json();

            createdVolunteerId = result.data.accountId;

            assert.ok(createdVolunteerId != null);
        });

        // Memastikan akun muncul pada daftar sesuai role dan District.
        await t.test("Created accounts appear in their respective lists", async function() {

            if (createdOfficerId != null) {
                const officerResponse = await getRequest(
                    "/api/account/officer",
                    adminOptions
                );

                assert.equal(officerResponse.status, 200);

                const officerResult = await officerResponse.json();

                const createdOfficer = officerResult.data.accounts.find(
                    account => String(account.id) === String(createdOfficerId)
                );

                assert.ok(createdOfficer);
                assert.equal(createdOfficer.role, "officer");

                assert.equal(
                    String(createdOfficer.districtId),
                    String(selectedDistrictId)
                );
            }

            if (createdVolunteerId != null) {
                const volunteerResponse = await getRequest(
                    "/api/account/volunteer",
                    adminOptions
                );

                assert.equal(volunteerResponse.status, 200);

                const volunteerResult = await volunteerResponse.json();

                const createdVolunteer = volunteerResult.data.accounts.find(
                    account => String(account.id) === String(createdVolunteerId)
                );

                assert.ok(createdVolunteer);
                assert.equal(createdVolunteer.role, "volunteer");

                assert.equal(
                    String(createdVolunteer.districtId),
                    String(selectedDistrictId)
                );
            }
        });

        // Admin berhasil mengubah informasi Officer.
        await t.test("Admin can update an Officer account", async function(t) {
            if (createdOfficerId == null) {
                return t.skip("Pembuatan akun Officer belum berhasil.");
            }

            const response = await patchRequest(
                `/api/account/officer/${createdOfficerId}`,
                {
                    ...adminOptions,
                    body: { name: updatedOfficerName }
                }
            );

            assert.equal(response.status, 200);

            const listResponse = await getRequest(
                "/api/account/officer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            const result = await listResponse.json();

            const updatedAccount = result.data.accounts.find(
                account => String(account.id) === String(createdOfficerId)
            );

            assert.ok(updatedAccount);
            assert.equal(updatedAccount.name, updatedOfficerName);
        });

        // Admin berhasil mengubah informasi Volunteer.
        await t.test("Admin can update a Volunteer account", async function(t) {
            if (createdVolunteerId == null) {
                return t.skip("Pembuatan akun Volunteer belum berhasil.");
            }

            const response = await patchRequest(
                `/api/account/volunteer/${createdVolunteerId}`,
                {
                    ...adminOptions,
                    body: { name: updatedVolunteerName }
                }
            );

            assert.equal(response.status, 200);

            const listResponse = await getRequest(
                "/api/account/volunteer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            const result = await listResponse.json();

            const updatedAccount = result.data.accounts.find(
                account => String(account.id) === String(createdVolunteerId)
            );

            assert.ok(updatedAccount);
            assert.equal(updatedAccount.name, updatedVolunteerName);
        });

        // Citizen tidak boleh mengubah akun Officer atau menonaktifkannya.
        if (citizenOptions != null) {

            await t.test("Citizen cannot update an Officer account", async function(t) {
                if (createdOfficerId == null) {
                    return t.skip("Pembuatan akun Officer belum berhasil.");
                }

                const response = await patchRequest(
                    `/api/account/officer/${createdOfficerId}`,
                    {
                        ...citizenOptions,
                        body: { name: "Citizen Mengubah Officer" }
                    }
                );

                assert.equal(response.status, 403);
            });

            await t.test("Citizen cannot deactivate an Officer account", async function(t) {
                if (createdOfficerId == null) {
                    return t.skip("Pembuatan akun Officer belum berhasil.");
                }

                const response = await patchRequest(
                    `/api/account/officer/${createdOfficerId}/deactivate`,
                    citizenOptions
                );

                assert.equal(response.status, 403);
            });
        }

        // Admin berhasil menonaktifkan dan mengaktifkan kembali Officer.
        await t.test("Admin can deactivate and activate an Officer account", async function(t) {
            if (createdOfficerId == null) {
                return t.skip("Pembuatan akun Officer belum berhasil.");
            }

            let response = await patchRequest(
                `/api/account/officer/${createdOfficerId}/deactivate`,
                adminOptions
            );

            assert.equal(response.status, 200);

            let listResponse = await getRequest(
                "/api/account/officer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            let result = await listResponse.json();

            let account = result.data.accounts.find(
                item => String(item.id) === String(createdOfficerId)
            );

            assert.ok(account);
            assert.equal(account.isActive, false);

            response = await patchRequest(
                `/api/account/officer/${createdOfficerId}/activate`,
                adminOptions
            );

            assert.equal(response.status, 200);

            listResponse = await getRequest(
                "/api/account/officer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            result = await listResponse.json();

            account = result.data.accounts.find(
                item => String(item.id) === String(createdOfficerId)
            );

            assert.ok(account);
            assert.equal(account.isActive, true);
        });

        // Admin berhasil menonaktifkan dan mengaktifkan kembali Volunteer.
        await t.test("Admin can deactivate and activate a Volunteer account", async function(t) {
            if (createdVolunteerId == null) {
                return t.skip("Pembuatan akun Volunteer belum berhasil.");
            }

            let response = await patchRequest(
                `/api/account/volunteer/${createdVolunteerId}/deactivate`,
                adminOptions
            );

            assert.equal(response.status, 200);

            let listResponse = await getRequest(
                "/api/account/volunteer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            let result = await listResponse.json();

            let account = result.data.accounts.find(
                item => String(item.id) === String(createdVolunteerId)
            );

            assert.ok(account);
            assert.equal(account.isActive, false);

            response = await patchRequest(
                `/api/account/volunteer/${createdVolunteerId}/activate`,
                adminOptions
            );

            assert.equal(response.status, 200);

            listResponse = await getRequest(
                "/api/account/volunteer",
                adminOptions
            );

            assert.equal(listResponse.status, 200);

            result = await listResponse.json();

            account = result.data.accounts.find(
                item => String(item.id) === String(createdVolunteerId)
            );

            assert.ok(account);
            assert.equal(account.isActive, true);
        });

        // Menguji penghapusan akun Officer dan Volunteer.
        await t.test("Admin can delete created accounts", async function() {
            if (createdOfficerId != null) {
                const response = await deleteRequest(
                    `/api/account/officer/${createdOfficerId}`,
                    adminOptions
                );

                assert.equal(response.status, 200);

                const listResponse = await getRequest(
                    "/api/account/officer",
                    adminOptions
                );

                const result = await listResponse.json();

                assert.ok(!result.data.accounts.some(
                    account => String(account.id) === String(createdOfficerId)
                ));

                createdOfficerId = null;
            }

            if (createdVolunteerId != null) {
                const response = await deleteRequest(
                    `/api/account/volunteer/${createdVolunteerId}`,
                    adminOptions
                );

                assert.equal(response.status, 200);

                const listResponse = await getRequest(
                    "/api/account/volunteer",
                    adminOptions
                );

                const result = await listResponse.json();

                assert.ok(!result.data.accounts.some(
                    account => String(account.id) === String(createdVolunteerId)
                ));

                createdVolunteerId = null;
            }
        });

    } finally {

        // Membersihkan akun uji yang belum berhasil dihapus.
        if (createdOfficerId != null) {
            const response = await deleteRequest(
                `/api/account/officer/${createdOfficerId}`,
                adminOptions
            );

            if (response.status !== 200) {
                console.error("Cleanup Officer gagal:", response.status);
            }
        }

        if (createdVolunteerId != null) {
            const response = await deleteRequest(
                `/api/account/volunteer/${createdVolunteerId}`,
                adminOptions
            );

            if (response.status !== 200) {
                console.error("Cleanup Volunteer gagal:", response.status);
            }
        }
    }

});