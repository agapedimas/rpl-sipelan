CREATE OR REPLACE VIEW CityView AS
SELECT
    City.id,
    City.provinceId,
    City.name,
    NOT EXISTS (SELECT 1 FROM District WHERE District.cityId = City.id) AS isDeleteable
FROM
    City;