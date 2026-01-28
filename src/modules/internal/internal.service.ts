import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from '../videos/video.entity';
import { ProcessingResultDto } from './dto/processing-result.dto';
import { VideoStatus } from '../../common/enums/video-status.enum';

@Injectable()
export class InternalService {
  constructor(
    @InjectRepository(Video)
    private readonly videosRepo: Repository<Video>,
  ) {}

  private assertAllowedStatus(status: VideoStatus) {
    const allowed = [VideoStatus.PROCESSING, VideoStatus.READY, VideoStatus.FAILED];
    if (!allowed.includes(status)) {
      throw new BadRequestException('Invalid status for internal update');
    }
  }

  private assertTransition(current: VideoStatus, next: VideoStatus) {
    const allowed: Record<VideoStatus, VideoStatus[]> = {
      [VideoStatus.CREATED]: [VideoStatus.PROCESSING, VideoStatus.FAILED],  
      [VideoStatus.UPLOADING]: [VideoStatus.PROCESSING, VideoStatus.FAILED],
      [VideoStatus.UPLOADED]: [VideoStatus.PROCESSING, VideoStatus.FAILED],
      [VideoStatus.PROCESSING]: [VideoStatus.READY, VideoStatus.FAILED],
      [VideoStatus.READY]: [], 
      [VideoStatus.FAILED]: [VideoStatus.PROCESSING], 
      [VideoStatus.DELETED]: [],
    };

    const ok = allowed[current]?.includes(next);
    if (!ok) throw new ConflictException(`Invalid status transition ${current} -> ${next}`);
  }

  async applyProcessingResult(videoId: string, dto: ProcessingResultDto) {
    this.assertAllowedStatus(dto.status);

    const video = await this.videosRepo.findOne({ where: { id: videoId } });
    if (!video) throw new NotFoundException('Video not found');

    if (video.status === VideoStatus.DELETED) {
      throw new ConflictException('Video is deleted');
    }

    if (video.status === VideoStatus.READY && dto.status === VideoStatus.READY) {
      return { ok: true, status: video.status };
    }

    this.assertTransition(video.status, dto.status);

    if (dto.status === VideoStatus.PROCESSING) {
      await this.videosRepo.update(video.id, {
        status: VideoStatus.PROCESSING,
        errorCode: null,
        errorMessage: null,
      });
      return { ok: true, status: VideoStatus.PROCESSING };
    }

    if (dto.status === VideoStatus.FAILED) {
      await this.videosRepo.update(video.id, {
        status: VideoStatus.FAILED,
        errorCode: dto.errorCode || 'PROCESSING_FAILED',
        errorMessage: dto.errorMessage || 'Processing failed',
        processedAt: dto.processedAt ? new Date(dto.processedAt) : null,
      });
      return { ok: true, status: VideoStatus.FAILED };
    }

    if (!dto.processedKey || !dto.thumbKey) {
      throw new BadRequestException('processedKey and thumbKey are required for READY');
    }

    await this.videosRepo.update(video.id, {
      status: VideoStatus.READY,
      processedKey: dto.processedKey,
      thumbKey: dto.thumbKey,
      durationSec: dto.durationSec ?? null,
      width: dto.width ?? null,
      height: dto.height ?? null,
      fps: dto.fps ?? null,
      processedAt: dto.processedAt ? new Date(dto.processedAt) : new Date(),
      errorCode: null,
      errorMessage: null,
    });

    return { ok: true, status: VideoStatus.READY };
  }
}
