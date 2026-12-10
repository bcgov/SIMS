import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class UpdateReturnedLoanEventsDataModel1796915753686 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Update-returned-loan-events-data-model.sql",
        "ReturnedLoanEvents",
      ),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-update-returned-loan-events-data-model.sql",
        "ReturnedLoanEvents",
      ),
    );
  }
}
