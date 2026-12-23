import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class IncreaseDisabilityNotesColumnsLength1798046673300
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Increase-notes-columns-length.sql",
        "StudentDisabilityProfileDisabilities",
      ),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-increase-notes-columns-length.sql",
        "StudentDisabilityProfileDisabilities",
      ),
    );
  }
}
