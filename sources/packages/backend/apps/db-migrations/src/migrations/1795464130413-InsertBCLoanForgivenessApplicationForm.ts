import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class InsertBCLoanForgivenessApplicationForm1795464130413 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Insert-bc-loan-forgiveness-application-form.sql",
        "DynamicFormConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Insert-bclf-underserved-communities-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Insert-bclf-employer-categories-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Insert-bclf-works-with-children-occupations-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Insert-bclf-underserved-community-occupations-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-insert-bclf-underserved-community-occupations-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-insert-bclf-works-with-children-occupations-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-insert-bclf-employer-categories-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-insert-bclf-underserved-communities-system-lookup.sql",
        "SystemLookupConfigurations",
      ),
    );
    await queryRunner.query(
      getSQLFileData(
        "Rollback-insert-bc-loan-forgiveness-application-form.sql",
        "DynamicFormConfigurations",
      ),
    );
  }
}
