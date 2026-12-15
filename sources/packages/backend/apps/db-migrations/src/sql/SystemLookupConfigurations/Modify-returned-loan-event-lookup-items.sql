DELETE FROM sims.system_lookup_configurations
WHERE
    lookup_category = 'Returned loan reasons';

WITH
    system_user_data AS (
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
                'Returned loan reasons',
                'A270 - ARREARS (270 DAYS IN ARREARS)',
                'A270',
                1
            ),
            (
                'Returned loan reasons',
                'S90 - SKIP (90 DAYS NO CONTACT)',
                'S90',
                2
            ),
            ('Returned loan reasons', 'B - BANKRUPTCY', 'B', 3),
            (
                'Returned loan reasons',
                'CP - CONSUMER PROPOSAL',
                'CP',
                4
            ),
            (
                'Returned loan reasons',
                'HRDC - REQUESTED BY HRDC',
                'HRDC',
                5
            ),
            (
                'Returned loan reasons',
                'N - NON-COOPERATIVE (REFUSES TO PAY)',
                'N',
                6
            ),
            (
                'Returned loan reasons',
                'OPD - ORDERLY PAYMENT OF DEBT',
                'OPD',
                7
            ),
            (
                'Returned loan reasons',
                'SBAL - SMALL BALANCE',
                'SBAL',
                8
            ),
            ('Returned loan reasons', 'U - UNEMPLOYED', 'U', 9),
            (
                'Returned loan reasons',
                'DIR - DEATH WHILE REPAYMENT STATUS',
                'DIR',
                10
            ),
            (
                'Returned loan reasons',
                'DIS - DEATH WHILE IN STUDIES (P/T) OR GRACE PERIOD (F/T)',
                'DIS',
                11
            ),
            (
                'Returned loan reasons',
                'PD - PERMANENT DISABILITY',
                'PD',
                12
            )
    ) AS lookup_data (
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority
    )
    CROSS JOIN system_user_data su;