CREATE OR REPLACE VIEW ProvinceView AS
SELECT
    Province.id,
    Province.name,
    (
        NOT EXISTS (
            SELECT 1
            FROM CityView
            WHERE
                CityView.provinceId = Province.id
                AND CityView.isDeleteable = FALSE
        )
    ) AS isDeleteable
FROM
    Province;