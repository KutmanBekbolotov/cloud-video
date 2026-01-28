import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { typeOrmConfig } from './database/typeorm.config';
import { VideoModule } from './modules/videos/video.module';
import { UploadModule } from './modules/uploads/upload.module';
import { InternalModule } from './modules/internal/internal.module';
import { S3Module } from './common/s3/s3.module';
import { RabbitModule } from './common/rabbit/rabbit.module';
import { RetentionModule } from './modules/retention/retention.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({ useFactory: typeOrmConfig }),
    VideoModule,
    UploadModule,
    InternalModule,
    RetentionModule,
    S3Module,
    RabbitModule,
  ],
})
export class AppModule {}
