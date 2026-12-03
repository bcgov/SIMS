WITH system_user_data AS (
    SELECT
        id
    FROM
        sims.users
    WHERE
        user_name = '8fb44f70-6ce6-11ed-b307-8743a2da47ef@system'
    LIMIT
        1
)
INSERT INTO
    sims.system_lookup_configurations (
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority,
        creator
    )
SELECT
    lookup_data.lookup_category,
    lookup_data.lookup_value,
    lookup_data.lookup_key,
    lookup_data.lookup_priority,
    su.id
FROM
    (
        VALUES
            (
                'BCLF underserved community occupation',
                'Audiologist',
                'audiologist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Diagnostic medical sonographer',
                'diagnosticMedicalSonographer',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Medical laboratory technologist',
                'medicalLaboratoryTechnologist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Midwifery',
                'midwifery',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Nursing (including licensed practical nursing, nurse practitioners, registered psychiatric nurses and registered nurses)',
                'nursingIncludingLicensedPracticalNursingNurse',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Occupational therapist',
                'occupationalTherapist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Physician, including residents',
                'physicianIncludingResidents',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Physiotherapist',
                'physiotherapist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Polysomnographer',
                'polysomnographer',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Radiation therapist',
                'radiationTherapist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Respiratory therapist',
                'respiratoryTherapist',
                1
            ),
            (
                'BCLF underserved community occupation',
                'Speech language pathologist',
                'speechLanguagePathologist',
                1
            )
    ) AS lookup_data(
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority
    )
    CROSS JOIN system_user_data su;
