import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RetentionService } from './retention.service';
import { Video } from '../videos/video.entity';
import { S3Module } from '../../common/s3/s3.module';

@Module({
  imports: [TypeOrmModule.forFeature([Video]), S3Module],
  providers: [RetentionService],
})
export class RetentionModule {}
