import { Module } from '@nestjs/common';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { RabbitPublisher } from './rabbit.publisher';

@Module({
  imports: [
    RabbitMQModule.forRoot({
      uri: process.env.RABBITMQ_URI!,
      exchanges: [
        {
          name: process.env.RABBITMQ_EXCHANGE || 'video.exchange',
          type: 'direct',
        },
      ],
      connectionInitOptions: { wait: true, timeout: 20000 },
      enableControllerDiscovery: false,
    }),
  ],
  providers: [RabbitPublisher],
  exports: [RabbitPublisher],
})
export class RabbitModule {}
