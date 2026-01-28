import { Injectable, Logger } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { TranscodeJobMessage } from './messages/transcode-job.message';

@Injectable()
export class RabbitPublisher {
  private readonly logger = new Logger(RabbitPublisher.name);

  constructor(private readonly amqp: AmqpConnection) {}

  async publishTranscodeJob(msg: TranscodeJobMessage) {
    const exchange = process.env.RABBITMQ_EXCHANGE || 'video.exchange';
    const routingKey = process.env.RABBITMQ_QUEUE_TRANSCODE || 'video.transcode';

    try {
      await this.amqp.publish(exchange, routingKey, msg, { persistent: true });
      return { ok: true };
    } catch (e) {
      this.logger.error(`Failed to publish transcode job`, (e as any)?.stack || String(e));
      throw e;
    }
  }
}
