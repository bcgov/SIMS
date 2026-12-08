import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class AddEducationProgramsConfigurationsProgramDataAdaptation1795550000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Add-program-data-adaptation-column.sql",
        "EducationProgramsConfigurations",
      ),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-add-program-data-adaptation-column.sql",
        "EducationProgramsConfigurations",
      ),
    );
  }
}
