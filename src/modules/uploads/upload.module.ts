import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { UploadSession } from './upload.entity';
import { Video } from '../videos/video.entity';
import { S3Module } from '../../common/s3/s3.module';

@Module({
  imports: [TypeOrmModule.forFeature([UploadSession, Video]), S3Module],
  controllers: [UploadController],
  providers: [UploadService],
})
export class UploadModule {}
