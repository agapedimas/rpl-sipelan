const {
    test,
    assert,
    getRequest,
    postRequest,
    putRequest,
    deleteRequest,
    createCookieJar
} = require("./main.test");

const { stdin, stdout } = require("node:process");

// Menguji apakah API dapat menampilkan seluruh daftar tipe bencana
test("GET disaster types returns a successful response", async function() {

    // Mengirim request GET ke endpoint daftar tipe bencana
    const response = await getRequest("/api/disaster-type");

    // Memastikan server memberikan HTTP status 200 (OK)
    assert.equal(response.status, 200);

    // Mengubah response JSON dari server menjadi objek JavaScript
    const result = await response.json();

    // Memastikan data disasterTypes yang diterima berbentuk array
    assert.ok(Array.isArray(result.data.disasterTypes));
});

// Menguji apakah API hanya mengembalikan tipe bencana yang aktif
test("GET active disaster types returns only active records", async function() {

    // Mengirim request GET ke endpoint tipe bencana aktif
    const response = await getRequest("/api/disaster-type/active");

    // Memastikan server memberikan HTTP status 200 (OK)
    assert.equal(response.status, 200);

    const result = await response.json();

    // Memastikan daftar tipe bencana berbentuk array
    assert.ok(Array.isArray(result.data.disasterTypes));

    // Memastikan setiap tipe bencana yang dikembalikan berstatus aktif
    assert.ok(result.data.disasterTypes.every(disasterType => Boolean(disasterType.isActive)));
});

// Menguji bisa menampilkan detail tipe bencana berdasarkan ID
test("GET disaster type by ID returns its detail", async function(context) {

    // Mengambil daftar tipe bencana untuk mendapatkan ID yang tersedia
    const listResponse = await getRequest("/api/disaster-type");

    // Memastikan request daftar tipe bencana berhasil
    assert.equal(listResponse.status, 200);

    const listResult = await listResponse.json();
    const disasterTypes = listResult.data.disasterTypes;

    // Memastikan data yang diterima berbentuk array
    assert.ok(Array.isArray(disasterTypes));

    // Melewati pengujian jika belum ada data tipe bencana
    if (disasterTypes.length === 0) {
        context.skip("Belum ada data tipe bencana untuk diuji.");
        return;
    }

    // Mengambil salah satu tipe bencana dari daftar
    const selectedDisasterType = disasterTypes[0];

    // Mengirim request untuk melihat detail tipe bencana berdasarkan ID
    const detailResponse = await getRequest(
        `/api/disaster-type/${selectedDisasterType.id}`
    );

    // Memastikan server berhasil memberikan detail tipe bencana
    assert.equal(detailResponse.status, 200);

    const detailResult = await detailResponse.json();

    // Memastikan ID pada detail sesuai dengan data yang dipilih
    assert.equal(
        detailResult.data.disasterType.id,
        selectedDisasterType.id
    );
});

// Cek akses menambahkan tipe bencana
test("POST disaster type requires Admin access", async function() {

    const response = await postRequest("/api/disaster-type", {
        body: {
            name: "Bencana Testing"
        }
    });

    // Memastikan sistem menolak akses pengguna yang tidak memiliki hak Admin
    assert.equal(response.status, 403);
});


// Cek akses menonaktifkan jenis bencana
test("PUT deactivate disaster type requires Admin access", async function() {

    const response = await putRequest("/api/disaster-type/1/deactivate");

    // Memastikan sistem menolak akses pengguna yang tidak memiliki hak Admin
    assert.equal(response.status, 403);
});


// Cek akses penghapusan oleh admin saja
test("DELETE disaster type requires Admin access", async function() {

    const response = await deleteRequest("/api/disaster-type/1");

    // Memastikan sistem menolak akses pengguna yang tidak memiliki hak Admin
    assert.equal(response.status, 403);
});
