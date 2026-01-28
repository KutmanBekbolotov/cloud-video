import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UploadSession } from './upload.entity';
import { Video } from '../videos/video.entity';
import { S3Service } from '../../common/s3/s3.service';
import { S3Path } from '../../common/utils/s3-path.util';
import { VideoStatus } from '../../common/enums/video-status.enum';
import { RabbitPublisher } from '../../common/rabbit/rabbit.publisher';

type UploadCompleteResult = {
  ok: true;
  rawKey: string;
  videoId: string;
  orgId: string;
};

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(
    @InjectRepository(UploadSession)
    private readonly uploadsRepo: Repository<UploadSession>,
    @InjectRepository(Video)
    private readonly videosRepo: Repository<Video>,
    private readonly dataSource: DataSource,
    private readonly s3: S3Service,
    private readonly publisher: RabbitPublisher,
  ) {}

  private assertPartNumber(partNumber: number) {
    if (!Number.isInteger(partNumber) || partNumber < 1) {
      throw new BadRequestException('Invalid partNumber');
    }
  }

  private assertTotalParts(totalParts: number) {
    if (!Number.isInteger(totalParts) || totalParts < 1) {
      throw new BadRequestException('totalParts must be an integer >= 1');
    }
    if (totalParts > 50000) {
      throw new BadRequestException('totalParts is too large');
    }
  }

  private async putPartBody(
    uploadId: string,
    partNumber: number,
    body: Buffer | NodeJS.ReadableStream,
  ) {
    this.assertPartNumber(partNumber);

    const session = await this.uploadsRepo.findOne({ where: { id: uploadId } });
    if (!session) throw new NotFoundException('Upload session not found');
    if (session.completed) {
      throw new ConflictException('Upload already completed');
    }

    const video = await this.videosRepo.findOne({ where: { id: session.videoId } });
    if (!video) throw new NotFoundException('Video not found');

    if (video.status === VideoStatus.CREATED) {
      await this.videosRepo.update(video.id, { status: VideoStatus.UPLOADING });
    }

    const key = S3Path.tmpPart(session.orgId, session.videoId, session.id, partNumber);

    await this.s3.putObject(key, body as any, 'application/octet-stream');

    return { ok: true, key };
  }

  async putPart(uploadId: string, partNumber: number, data: Buffer) {
    return this.putPartBody(uploadId, partNumber, data);
  }

  async putPartStream(
    uploadId: string,
    partNumber: number,
    stream: NodeJS.ReadableStream,
  ) {
    return this.putPartBody(uploadId, partNumber, stream);
  }

  async complete(uploadId: string, totalParts: number): Promise<UploadCompleteResult> {
    this.assertTotalParts(totalParts);

    return this.dataSource.transaction(async (tx) => {
      const uploadsRepo = tx.getRepository(UploadSession);
      const videosRepo = tx.getRepository(Video);

      const session = await uploadsRepo.findOne({
        where: { id: uploadId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session) throw new NotFoundException('Upload session not found');

      const video = await videosRepo.findOne({ where: { id: session.videoId } });
      if (!video) throw new NotFoundException('Video not found');

      if (session.completed) {
        if (!video.rawKey) {
          throw new ConflictException('Upload completed but rawKey is missing');
        }
        return { ok: true, rawKey: video.rawKey, videoId: video.id, orgId: session.orgId };
      }

      for (let i = 1; i <= totalParts; i++) {
        const partKey = S3Path.tmpPart(session.orgId, session.videoId, session.id, i);
        const exists = await this.s3.exists(partKey);
        if (!exists) throw new BadRequestException(`Missing part ${i}`);
      }

      const now = new Date();
      const rawKey = S3Path.raw(session.orgId, now, session.videoId);

      const uploadedAt = new Date();
      const expiresAt = new Date(uploadedAt.getTime() + 90 * 24 * 60 * 60 * 1000);

      const uploadMultipartId = await this.s3.createMultipartUpload(rawKey, 'video/x-msvideo');

      const parts: { PartNumber: number; ETag: string }[] = [];
      try {
        for (let i = 1; i <= totalParts; i++) {
          const partKey = S3Path.tmpPart(session.orgId, session.videoId, session.id, i);
          const stream = await this.s3.getObjectStream(partKey);
          const etag = await this.s3.uploadPart(rawKey, uploadMultipartId, i, stream);
          parts.push({ PartNumber: i, ETag: etag });
        }

        await this.s3.completeMultipartUpload(rawKey, uploadMultipartId, parts);
      } catch (e) {
        this.logger.error(
          `Assemble failed: uploadId=${uploadId} videoId=${video.id}`,
          (e as any)?.stack || String(e),
        );
        await this.s3.abortMultipartUpload(rawKey, uploadMultipartId);
        throw new ConflictException('Failed to assemble upload, try again');
      } finally {
        const prefix = S3Path.tmpPrefix(session.orgId, session.videoId, session.id);
        try {
          await this.s3.deleteByPrefix(prefix);
        } catch (e) {
          this.logger.warn(`Tmp cleanup failed prefix=${prefix}: ${String(e)}`);
        }
      }

      await videosRepo.update(video.id, {
        rawKey,
        uploadedAt,
        expiresAt,
        status: VideoStatus.UPLOADED,
        errorCode: null,
        errorMessage: null,
      });

      session.totalParts = totalParts;
      session.completed = true;
      await uploadsRepo.save(session);

      await this.publisher.publishTranscodeJob({
        videoId: video.id,
        orgId: session.orgId,
        rawKey,
        createdAt: new Date().toISOString(),
      });

      await videosRepo.update(video.id, {
        status: VideoStatus.PROCESSING,
      });

      return { ok: true, rawKey, videoId: video.id, orgId: session.orgId };

    });
  }
}
