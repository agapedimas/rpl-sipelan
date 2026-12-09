CREATE OR REPLACE VIEW ProvinceView AS
SELECT
    Province.id,
    Province.name,
    NOT EXISTS (SELECT 1 FROM City WHERE City.provinceId = Province.id) AS isDeleteable
FROM
    Province;