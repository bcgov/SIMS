import { MigrationInterface, QueryRunner } from "typeorm";
import { getSQLFileData } from "../utilities/sqlLoader";

export class DropQueueConfigurationsSettings1798137307000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData("Delete-legacy-bull-queues.sql", "Queue"),
    );
    await queryRunner.query(
      getSQLFileData("Drop-col-queue-configurations-settings.sql", "Queue"),
    );
    await queryRunner.query(
      getSQLFileData("Sync-bull-mq-queues-configuration.sql", "Queue"),
    );
  }

  /**
   * The BullMQ queues configuration synchronization is intentionally not reverted.
   * The forward migration only aligns every environment with the values already
   * in production, hence there is no previous value worth restoring.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      getSQLFileData(
        "Rollback-drop-col-queue-configurations-settings.sql",
        "Queue",
      ),
    );
    await queryRunner.query(
      getSQLFileData("Rollback-delete-legacy-bull-queues.sql", "Queue"),
    );
  }
}
