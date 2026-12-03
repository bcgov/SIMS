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
                'BCLF works with children occupation',
                'Audiologist',
                'audiologist',
                1
            ),
            (
                'BCLF works with children occupation',
                'Occupational therapist',
                'occupationalTherapist',
                1
            ),
            (
                'BCLF works with children occupation',
                'Physiotherapist',
                'physiotherapist',
                1
            ),
            (
                'BCLF works with children occupation',
                'School psychologist',
                'schoolPsychologist',
                1
            ),
            (
                'BCLF works with children occupation',
                'Speech language pathologist',
                'speechLanguagePathologist',
                1
            ),
            (
                'BCLF works with children occupation',
                'Teacher of the deaf/hard of hearing or the visually impaired',
                'teacherOfTheDeafHardOfHearingOrTheVisuallyImpaired',
                1
            ),
            (
                'BCLF works with children occupation',
                'Technology educator',
                'technologyEducator',
                1
            )
    ) AS lookup_data(
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority
    )
    CROSS JOIN system_user_data su;
