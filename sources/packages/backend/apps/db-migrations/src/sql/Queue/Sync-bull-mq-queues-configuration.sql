-- Synchronize the BullMQ queue configurations across all environments, ensuring any
-- manual change applied directly to an environment (e.g. the IER12 scheduler cron)
-- is aligned and the configurations are equivalent to the legacy Bull configurations
-- previously used in production (e.g. virus-scan retries and the hourly
-- assessment-workflow-queue-retry scheduler).
-- The is_active flag is intentionally not changed.
UPDATE
    sims.queue_configurations
SET
    queue_configuration = production_values.queue_configuration
FROM
    (
        VALUES
        (
            'application.archive-applications',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 0 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'cas.cas-invoices-batches-creation',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 21 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'cas.cas-send-invoices',
            $json$
            {
                "jobData": {
                    "pollingRecordsLimit": 2000
                },
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 8,13,19 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'cas.cas-supplier-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 13 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'cra.cra-process-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 22 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'cra.cra-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 9 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.application-changes-report-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 9 * * 1"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.disbursement-receipts-file-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 7 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 3600000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.e-cert-cancellation-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 21 * * 6"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.federal-restrictions-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 6 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.full-time-e-cert-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 1 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.full-time-feedback-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 13 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.full-time-msfaa-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 2 * * 1-5"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.full-time-msfaa-process-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "15 10 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.part-time-e-cert-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 1 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.part-time-feedback-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 5 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.part-time-msfaa-process-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 1 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.part-time-msfaa-process-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 5 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.returned-loans-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 9 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.sin-validation-process-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 7 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.sin-validation-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 7 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'esdc.student-loan-balances-part-time-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "30 23 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 5184000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'institution.ece-process-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 0 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'institution.ece-process-response-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "45 23 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'institution.ier12-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 23 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'notifications.process-notifications',
            $json$
            {
                "jobData": {
                    "externalRateLimit": 490,
                    "pollingRecordsLimit": 100,
                    "externalRateLimitSeconds": 60
                },
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "*/30 * * * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "removeOnComplete": {
                        "age": 1800
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'notifications.student-application-notifications',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 1 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'security.virus-scan',
            $json$
            {
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 900000,
                    "attempts": 12,
                    "removeOnComplete": {
                        "age": 604800
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'sfas.sfas-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "15/30 * * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'sfas.sims-to-sfas-integration',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 1,5,9,13,17,21 * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            't4a.t4a-upload',
            $json$
            {
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 900000,
                    "attempts": 12,
                    "removeOnComplete": {
                        "age": 604800
                    }
                }
            }
            $json$::jsonb
        ),
        (
            't4a.t4a-upload-enqueuer',
            $json$
            {
                "jobData": {
                    "maxFileUploadsPerBatch": 100
                },
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 6 * 2-5 *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'workflow.assessment-workflow-enqueuer',
            $json$
            {
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "*/30 * * * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "removeOnComplete": {
                        "age": 3600
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'workflow.assessment-workflow-queue-retry',
            $json$
            {
                "jobData": {
                    "amountHoursAssessmentRetry": 6
                },
                "repeatOptions": {
                    "tz": "America/Vancouver",
                    "pattern": "0 * * * *"
                },
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 2592000
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'workflow.cancel-application-assessment',
            $json$
            {
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 900000,
                    "attempts": 12,
                    "removeOnComplete": {
                        "age": 604800
                    }
                }
            }
            $json$::jsonb
        ),
        (
            'workflow.start-application-assessment',
            $json$
            {
                "dashboardReadonly": false,
                "defaultJobOptions": {
                    "backoff": 180000,
                    "attempts": 3,
                    "removeOnComplete": {
                        "age": 86400
                    }
                }
            }
            $json$::jsonb
        )
    ) AS production_values(queue_name, queue_configuration)
WHERE
    sims.queue_configurations.queue_name = production_values.queue_name;
