import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from './video.entity';
import { CreateVideoDto } from './dto/create-video.dto';
import { ListVideosDto } from './dto/list-videos.dto';
import { VideoStatus } from '../../common/enums/video-status.enum';
import { S3Service } from '../../common/s3/s3.service';
import { UploadSession } from '../uploads/upload.entity';


@Injectable()
export class VideoService {
  constructor(
    @InjectRepository(Video)
    private readonly repo: Repository<Video>,
    @InjectRepository(UploadSession) private readonly uploadsRepo: Repository<UploadSession>,
    private readonly s3: S3Service,
    
  ) {}

async create(dto: CreateVideoDto) {
  const video = this.repo.create({
    orgId: dto.orgId,
    uploaderUserId: dto.uploaderUserId,
    originalFilename: dto.originalFilename || 'video',
    status: VideoStatus.CREATED,
  });

  await this.repo.save(video);

  const session = this.uploadsRepo.create({
    videoId: video.id,
    orgId: dto.orgId,
    completed: false,
  });
  await this.uploadsRepo.save(session);

  return { videoId: video.id, uploadId: session.id };
}


  async findAll(dto: ListVideosDto) {
    const qb = this.repo.createQueryBuilder('v');

    if (dto.orgId) qb.andWhere('v.orgId = :orgId', { orgId: dto.orgId });
    if (dto.status) qb.andWhere('v.status = :status', { status: dto.status });

    if (dto.dateFrom)
      qb.andWhere('v.createdAt >= :from', { from: new Date(dto.dateFrom) });
    if (dto.dateTo)
      qb.andWhere('v.createdAt <= :to', { to: new Date(dto.dateTo) });

    if (dto.q)
      qb.andWhere('v.originalFilename ILIKE :q', { q: `%${dto.q}%` });

    const total = await qb.getCount();

    const items = await qb
      .orderBy('v.createdAt', 'DESC')
      .skip((dto.page - 1) * dto.limit)
      .take(dto.limit)
      .getMany();

    return {
      items: await Promise.all(
        items.map(async (v) => ({
          id: v.id,
          orgId: v.orgId,
          createdAt: v.createdAt,
          status: v.status,
          durationSec: v.durationSec,
          expiresAt: v.expiresAt,
          thumbUrl: v.thumbKey
            ? await this.s3.getSignedGetUrl(v.thumbKey)
            : null,
        })),
      ),
      total,
      page: dto.page,
      limit: dto.limit,
    };
  }

  async findOne(id: string) {
    const video = await this.repo.findOne({ where: { id } });
    if (!video) throw new NotFoundException('Video not found');
    return video;
  }

  async getPlayUrl(id: string) {
    const video = await this.findOne(id);

    if (video.status !== VideoStatus.READY || !video.processedKey) {
      throw new ConflictException(`Video status is ${video.status}`);
    }

    return {
      url: await this.s3.getSignedGetUrl(video.processedKey),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    };
  }

  async getRawUrl(id: string) {
    const video = await this.findOne(id);
    if (!video.rawKey) throw new NotFoundException('Raw not available');

    return {
      url: await this.s3.getSignedGetUrl(video.rawKey),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    };
  }
}
