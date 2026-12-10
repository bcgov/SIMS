import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class AddBCLoanForgivenessManagement1796873412365 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Add-bc-loan-forgiveness-form-submission-item-to-students.sql",
        "Student",
      ),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-bc-loan-forgiveness-form-submission-item-to-students.sql",
        "Student",
      ),
    );
  }
}
