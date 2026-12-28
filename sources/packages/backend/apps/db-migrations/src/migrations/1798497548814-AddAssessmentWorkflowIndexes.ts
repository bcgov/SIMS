import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class AddAssessmentWorkflowIndexes1798497548814 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData("Add-assessment-workflow-indexes.sql", "Applications"),
    );
    await queryRunner.query(
      getSQLFileData("Add-application-id-index.sql", "StudentAssessments"),
    );
    await queryRunner.query(
      getSQLFileData(
        "Add-student-assessment-id-index.sql",
        "DisbursementSchedules",
      ),
    );
    await queryRunner.query(
      getSQLFileData("Add-student-id-index.sql", "MSFAANumbers"),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData("Rollback-add-student-id-index.sql", "MSFAANumbers"),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-student-assessment-id-index.sql",
        "DisbursementSchedules",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-application-id-index.sql",
        "StudentAssessments",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-assessment-workflow-indexes.sql",
        "Applications",
      ),
    );
  }
}
