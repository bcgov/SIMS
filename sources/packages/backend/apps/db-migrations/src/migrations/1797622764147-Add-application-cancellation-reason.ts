import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class AddApplicationCancellationReason1797622764147 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData("Add-application-cancellation-reason.sql", "Types"),
    );
    await queryRunner.query(
      getSQLFileData("Add-cancellation-reason-column.sql", "Applications"),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-cancellation-reason-column.sql",
        "Applications",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-application-cancellation-reason.sql",
        "Types",
      ),
    );
  }
}
