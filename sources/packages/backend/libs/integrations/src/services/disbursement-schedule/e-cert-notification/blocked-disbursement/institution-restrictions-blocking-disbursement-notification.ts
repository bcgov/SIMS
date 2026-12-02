import { Injectable } from "@nestjs/common";
import {
  InstitutionRestrictionBlockingApplicationNotification,
  NotificationActionsService,
  RestrictionCode,
} from "@sims/services";
import {
  Application,
  NotificationMessageType,
  Notification,
  Restriction,
} from "@sims/sims-db";
import { EntityManager, In } from "typeorm";
import { ECertNotification } from "../e-cert-notification";
import {
  ECertFailedValidation,
  EligibleECertDisbursement,
} from "../../disbursement-schedule.models";

/**
 * Result of checking if a notification should be created.
 * When shouldCreateNotification is false, additionalInfo is not present.
 * When shouldCreateNotification is true, additionalInfo is included.
 */
type NotificationCheckResult<T> =
  | { shouldCreateNotification: false }
  | { shouldCreateNotification: true; additionalInfo?: T };

/**
 * Restriction codes that block disbursement acceptance.
 */
const DISBURSEMENT_BLOCKING_RESTRICTION_CODES = new Set([
  RestrictionCode.SUS,
  RestrictionCode.LSC,
]);

/**
 * Creates a notification for a blocked disbursement due to institution restrictions.
 */
@Injectable()
export class InstitutionRestrictionsBlockingDisbursementNotification extends ECertNotification {
  constructor(
    private readonly notificationActionsService: NotificationActionsService,
  ) {
    super(
      "Institution restriction blocking application",
      NotificationMessageType.InstitutionRestrictionBlockingApplication,
    );
  }

  /**
   * Determines if a notification should be created based on the restriction codes.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @returns restriction codes that need notifications as additional info.
   */
  protected async shouldCreateNotification<T = RestrictionCode[]>(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
  ): Promise<NotificationCheckResult<T>> {
    const blockingRestrictions =
      this.getBlockingRestrictionCodesForNotification(eCertDisbursement);
    if (!blockingRestrictions.length) {
      return { shouldCreateNotification: false };
    }
    // Get restriction codes for which notifications have already been sent
    const sentRestrictionCodes =
      await this.getSentRestrictionCodesForDisbursement(
        eCertDisbursement,
        entityManager,
      );
    // Return only restriction codes that need notifications
    const restrictionCodesToSend = blockingRestrictions.filter(
      (code) => !sentRestrictionCodes.includes(code),
    );
    if (!restrictionCodesToSend.length) {
      return { shouldCreateNotification: false };
    }
    return {
      shouldCreateNotification: restrictionCodesToSend.length > 0,
      additionalInfo: restrictionCodesToSend as T,
    };
  }

  /**
   * Gets the restriction codes that are blocking this disbursement.
   * @param eCertDisbursement eligible disbursement to check.
   * @returns array of restriction codes that block the disbursement.
   */
  private getBlockingRestrictionCodesForNotification(
    eCertDisbursement: EligibleECertDisbursement,
  ): RestrictionCode[] {
    const blockingCodes: RestrictionCode[] = [];
    for (const failedValidation of eCertDisbursement.failedValidations) {
      if (
        failedValidation.resultType ===
        ECertFailedValidation.HasStopDisbursementInstitutionRestriction
      ) {
        for (const restriction of failedValidation.additionalInfo
          .restrictions) {
          const code = restriction.code as RestrictionCode;
          if (
            DISBURSEMENT_BLOCKING_RESTRICTION_CODES.has(code) &&
            !blockingCodes.includes(code)
          ) {
            blockingCodes.push(code);
          }
        }
      }
    }
    return blockingCodes;
  }

  /**
   * Gets the restriction codes for which notifications have already been sent for this disbursement.
   * @param eCertDisbursement eligible disbursement to check.
   * @param entityManager entity manager to execute in transaction.
   * @returns array of restriction codes that already have notifications sent.
   */
  private async getSentRestrictionCodesForDisbursement(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
  ): Promise<RestrictionCode[]> {
    // The metadata also contains the restriction code, hence an exact JSON match cannot be used.
    const notifications = await entityManager
      .getRepository(Notification)
      .createQueryBuilder("notification")
      .select(["notification.id", "notification.metadata"])
      .innerJoin("notification.notificationMessage", "notificationMessage")
      .where("notificationMessage.id = :notificationMessageId", {
        notificationMessageId: this.notificationMessageType,
      })
      .andWhere("notification.metadata->>'disbursementId' = :disbursementId", {
        disbursementId: eCertDisbursement.disbursement.id,
      })
      .getMany();
    return notifications.map(
      (notification) =>
        notification.metadata?.restrictionCode as RestrictionCode,
    );
  }

  /**
   * Creates a notification for the given e-Cert disbursement.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @param additionalInfo restriction codes that require notifications.
   */
  protected async createNotification(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
    additionalInfo?: unknown,
  ): Promise<void> {
    const restrictionCodes = additionalInfo as RestrictionCode[];
    // Restriction descriptions are not part of the e-Cert validation result and are retrieved by code.
    const restrictions = await entityManager.getRepository(Restriction).find({
      select: { id: true, restrictionCode: true, description: true },
      where: { restrictionCode: In(restrictionCodes) },
    });
    const restrictionDescriptions = new Map(
      restrictions.map(
        (restriction) =>
          [restriction.restrictionCode, restriction.description] as const,
      ),
    );
    const application = await entityManager
      .getRepository(Application)
      .findOneOrFail({
        select: {
          id: true,
          applicationNumber: true,
          student: {
            id: true,
            birthDate: true,
            user: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          currentAssessment: {
            id: true,
            offering: {
              id: true,
              educationProgram: { id: true, name: true },
              institutionLocation: {
                id: true,
                institution: {
                  id: true,
                  operatingName: true,
                },
                name: true,
              },
            },
          },
        },
        relations: {
          currentAssessment: {
            offering: {
              educationProgram: true,
              institutionLocation: { institution: true },
            },
          },
          student: { user: true },
        },
        where: { id: eCertDisbursement.applicationId },
      });
    // Create one notification per restriction code.
    const notifications =
      restrictionCodes.map<InstitutionRestrictionBlockingApplicationNotification>(
        (restrictionCode) => ({
          givenNames: application.student.user.firstName,
          lastName: application.student.user.lastName,
          studentEmail: application.student.user.email,
          birthDate: application.student.birthDate,
          applicationNumber: application.applicationNumber,
          institutionOperatingName:
            application.currentAssessment.offering.institutionLocation
              .institution.operatingName,
          locationName:
            application.currentAssessment.offering.institutionLocation.name,
          programName:
            application.currentAssessment.offering.educationProgram.name,
          restrictionDescription: restrictionDescriptions.get(restrictionCode),
          metadata: {
            disbursementId: eCertDisbursement.disbursement.id,
            restrictionCode,
          },
        }),
      );
    if (notifications.length) {
      await this.notificationActionsService.saveInstitutionRestrictionBlockingApplicationNotification(
        notifications,
        entityManager,
      );
    }
  }
}
