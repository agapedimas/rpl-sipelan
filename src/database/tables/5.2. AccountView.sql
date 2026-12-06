-- For account list, not showing picture
CREATE OR REPLACE VIEW AccountView AS
SELECT
    id, 
    name, 
    nik,
    phone, 
    role,
    districtId,
    (SELECT displayName FROM Domicile d WHERE d.districtId = a.districtId ) AS domicile,
    isActive
FROM
    Account a
ORDER BY name;