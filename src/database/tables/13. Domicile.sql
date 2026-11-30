CREATE OR REPLACE VIEW Domicile AS
SELECT
    d.id AS districtId, 
    d.name AS districtName, 
    c.id AS cityId,
    c.name AS cityName, 
    p.id AS provinceId,
    p.name AS provinceName,
    d.postalCode AS postalCode,
    CONCAT(d.name, ', ', c.name, ', ', p.name, ' ', d.postalCode) AS displayName
FROM
    District d
    LEFT JOIN City c ON c.id = d.cityId
    LEFT JOIN Province p ON p.id = c.provinceId;


CREATE OR REPLACE VIEW DomicileStats AS
SELECT
    d.id AS districtId, 
    d.name AS districtName, 
    c.id AS cityId,
    c.name AS cityName, 
    p.id AS provinceId,
    p.name AS provinceName,
    d.postalCode AS postalCode,
    CONCAT(d.name, ', ', c.name, ', ', p.name, ' ', d.postalCode) AS displayName,
    (SELECT COUNT(id) FROM ReportView r WHERE d.id = r.districtId ) AS reportsCount,
    (SELECT COUNT(id) FROM Submission s WHERE d.id = s.districtId) AS submissionsCount,
    (SELECT COUNT(id) FROM AccountView a WHERE a.role = 'officer' AND d.id = a.districtId) AS officersCount,
    (SELECT COUNT(id) FROM AccountView a WHERE a.role = 'volunteer' AND d.id = a.districtId) AS volunteersCount,
    (SELECT COUNT(id) FROM AccountView a WHERE a.role = 'citizen' AND d.id = a.districtId) AS citizensCount
FROM
    District d
    LEFT JOIN City c ON c.id = d.cityId
    LEFT JOIN Province p ON p.id = c.provinceId;