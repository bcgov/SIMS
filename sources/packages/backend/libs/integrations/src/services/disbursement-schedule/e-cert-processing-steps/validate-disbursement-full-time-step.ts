import {
  FormYesNoOptions,
  ModifiedIndependentStatus,
  RestrictionActionType,
} from "@sims/sims-db";
import { ProcessSummary } from "@sims/utilities/logger";
import { EntityManager } from "typeorm";
import { ECertProcessStep, ValidateDisbursementBase } from ".";
import { Injectable } from "@nestjs/common";
import {
  ECertFailedValidation,
  ECertFailedValidationResult,
  EligibleECertDisbursement,
} from "../disbursement-schedule.models";
import {
  ECertPreValidator,
  ECertPreValidatorResult,
} from "@sims/integrations/services/disbursement-schedule/e-cert-calculation/e-cert-pre-validation-service-models";
import { FeatureTogglesService } from "@sims/services";

/**
 * Specific e-Cert validations for full-time.
 */
@Injectable()
export class ValidateDisbursementFullTimeStep
  extends ValidateDisbursementBase
  implements ECertProcessStep, ECertPreValidator
{
  constructor(featureTogglesService: FeatureTogglesService) {
    super(featureTogglesService);
  }

  /**
   * Validate full-time disbursements.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param _entityManager not used for this step.
   * @param log cumulative log summary.
   */
  async executeStep(
    eCertDisbursement: EligibleECertDisbursement,
    _entityManager: EntityManager,
    log: ProcessSummary,
  ): Promise<boolean> {
    const validationResult = await this.executePreValidations(
      eCertDisbursement,
      _entityManager,
      log,
    );
    return validationResult.canGenerateECert;
  }

  /**
   * Allow the evaluation of conditions that would block
   * an eligible disbursement to be disbursed.
   * The intention to to know ahead of time of the existence
   * of such conditions in a way that an action can take
   * to allow the money to be disbursed.
   * @param eCertDisbursement eligible disbursement to be validated.
   * @param _entityManager not used for full-time.
   * @param log keep it compliant with the required parameters
   * used by {@link ECertProcessStep}.
   * @param targetValidations list of validations that should only be executed. If not provided, all validations must be executed.
   * @returns list of failed validations, otherwise an empty array if
   * no blocking conditions were found.
   */
  async executePreValidations(
    eCertDisbursement: EligibleECertDisbursement,
    _entityManager: EntityManager,
    log: ProcessSummary,
    targetValidations?: ECertFailedValidation[],
  ): Promise<ECertPreValidatorResult> {
    log.info("Executing full-time disbursement validations.");
    const validationResults = super.validate(
      eCertDisbursement,
      log,
      targetValidations,
    );
    // Validate stop full-time disbursement restrictions.
    super.validateStopDisbursementRestriction(
      eCertDisbursement,
      RestrictionActionType.StopFullTimeDisbursement,
      validationResults,
      log,
      targetValidations,
    );
    // Validate modified independent status when estranged from parents.
    this.validateModifiedIndependentStatus(
      eCertDisbursement,
      log,
      validationResults,
      targetValidations,
    );
    eCertDisbursement.failedValidations = validationResults;
    return new ECertPreValidatorResult(validationResults);
  }

  /**
   * Validate if application modified independent status match with student modified independent status.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param log cumulative log summary.
   * @param targetValidations list of validations that should only be executed. If not provided, all validations must be executed.
   */
  private validateModifiedIndependentStatus(
    eCertDisbursement: EligibleECertDisbursement,
    log: ProcessSummary,
    validationResults: ECertFailedValidationResult[],
    targetValidations?: ECertFailedValidation[],
  ): void {
    if (
      !this.canExecuteValidation(
        ECertFailedValidation.ModifiedIndependentStatusNotApproved,
        targetValidations,
      )
    ) {
      return;
    }
    if (
      eCertDisbursement.modifiedIndependentDetails.estrangedFromParents ===
        FormYesNoOptions.Yes &&
      eCertDisbursement.modifiedIndependentDetails
        .studentProfileModifiedIndependent !==
        ModifiedIndependentStatus.Approved
    ) {
      log.info(
        `Student answered '${FormYesNoOptions.Yes}' for estranged from parents but the modified independent status is '${eCertDisbursement.modifiedIndependentDetails.studentProfileModifiedIndependent}', the disbursement calculation will not proceed.`,
      );
      validationResults.push({
        resultType: ECertFailedValidation.ModifiedIndependentStatusNotApproved,
      });
    }
  }
}
