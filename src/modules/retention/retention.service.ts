import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from '../videos/video.entity';
import { VideoStatus } from '../../common/enums/video-status.enum';
import { S3Service } from '../../common/s3/s3.service';

@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(
    @InjectRepository(Video)
    private readonly videosRepo: Repository<Video>,
    private readonly s3: S3Service,
  ) {}

  @Cron('0 0 2 * * *')
  async runDailyRetention() {
    const now = new Date();
    const batchSize = 100;

    let processed = 0;
    let deleted = 0;
    let errors = 0;

    while (true) {
      const batch = await this.videosRepo
        .createQueryBuilder('v')
        .where('v.expiresAt IS NOT NULL')
        .andWhere('v.expiresAt <= :now', { now })
        .andWhere('v.status != :deleted', { deleted: VideoStatus.DELETED })
        .orderBy('v.expiresAt', 'ASC')
        .take(batchSize)
        .getMany();

      if (batch.length === 0) break;

      for (const v of batch) {
        processed++;
        try {
          const keys = [v.rawKey, v.processedKey, v.thumbKey].filter(Boolean) as string[];

          for (const key of keys) {
            try {
              await this.s3.deleteObject(key);
            } catch (e) {
              this.logger.warn(`Delete object failed key=${key} videoId=${v.id}: ${String(e)}`);
            }
          }

          await this.videosRepo.update(v.id, {
            status: VideoStatus.DELETED,
            deletedAt: new Date(),
          });

          deleted++;
        } catch (e) {
          errors++;
          this.logger.error(`Retention failed videoId=${v.id}`, (e as any)?.stack || String(e));
        }
      }
    }

    this.logger.log(`Retention finished. processed=${processed} deleted=${deleted} errors=${errors}`);
  }
}
