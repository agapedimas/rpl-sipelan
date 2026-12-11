CREATE OR REPLACE VIEW CityView AS
SELECT
    City.id,
    City.provinceId,
    City.name,
    (
        NOT EXISTS (
            SELECT 1
            FROM DistrictView
            WHERE
                DistrictView.cityId = City.id
                AND DistrictView.isDeleteable = FALSE
        )
    ) AS isDeleteable
FROM
    City;