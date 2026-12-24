import { Inject, Module, OnModuleInit } from "@nestjs/common";
import { ModuleRef } from "@nestjs/core";
import { BULL_BOARD_INSTANCE, BullBoardInstance } from "@bull-board/nestjs";
import { QueueService } from "@sims/services/queue/queue.service";
import { LoggerService } from "@sims/utilities/logger";
import { QueueModel } from "@sims/services/queue";
import { Queue } from "bullmq";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { getQueueToken } from "@nestjs/bullmq";
import { BULL_BOARD_QUEUE_DELIMITER } from "@sims/services/constants";

@Module({})
export class BullBoardQueuesRegistrationModule implements OnModuleInit {
  constructor(
    private readonly moduleRef: ModuleRef,
    private readonly queueService: QueueService,
    @Inject(BULL_BOARD_INSTANCE)
    private readonly board: BullBoardInstance,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Adds all queues to the bull board during application initialization
   * checking if the queue is active and if it is a scheduler.
   */
  async onModuleInit(): Promise<void> {
    const queues = await this.queueService.queueConfigurationModel();
    this.addQueuesToBoard(queues);
  }

  /**
   * Add the queues to bull dashboard.
   * @param queues queues to be added to the bull dashboard.
   */
  private addQueuesToBoard(queues: QueueModel[]): void {
    queues.forEach((queue) => {
      if (!queue.isActive && queue.isScheduler) {
        this.logger.log(`Queue service '${queue.name}' is inactive.`);
        return;
      }
      const queueProvider = this.moduleRef.get<Queue>(
        getQueueToken(queue.name),
        {
          strict: false,
        },
      );
      const queueAdapter = new BullMQAdapter(queueProvider, {
        readOnlyMode: queue.dashboardReadonly,
        delimiter: BULL_BOARD_QUEUE_DELIMITER,
      });
      this.board.addQueue(queueAdapter);
    });
  }
}
