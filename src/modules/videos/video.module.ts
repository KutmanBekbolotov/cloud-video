import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Video } from './video.entity';
import { VideoService } from './video.service';
import { VideoController } from './video.controller';
import { S3Module } from '../../common/s3/s3.module';
import { UploadSession } from '../uploads/upload.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Video, UploadSession]), S3Module],
  providers: [VideoService],
  controllers: [VideoController],
})
export class VideoModule {}
