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
    await queryRunner.query(
      getSQLFileData(
        "Modify-returned-loan-event-lookup-items.sql",
        "SystemLookupConfigurations",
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
    await queryRunner.query(
      getSQLFileData(
        "Rollback-modify-returned-loan-event-lookup-items.sql",
        "SystemLookupConfigurations",
      ),
    );
  }
}
