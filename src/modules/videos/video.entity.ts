import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { VideoStatus } from '../../common/enums/video-status.enum';

@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  orgId: string;

  @Column({ nullable: true })
  uploaderUserId?: string | null;

  @Column()
  originalFilename: string;

  @Column({ nullable: true })
  rawKey?: string | null;

  @Column({ nullable: true })
  processedKey?: string | null;

  @Column({ nullable: true })
  thumbKey?: string | null;

  @Index()
  @Column({ type: 'enum', enum: VideoStatus, default: VideoStatus.CREATED })
  status: VideoStatus;

  @Column({ nullable: true })
  durationSec?: number | null;

  @Column({ nullable: true })
  width?: number | null;

  @Column({ nullable: true })
  height?: number | null;

  @Column({ nullable: true, type: 'float' })
  fps?: number | null;

  @Column({ nullable: true })
  errorCode?: string | null;

  @Column({ nullable: true, type: 'text' })
  errorMessage?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  uploadedAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  processedAt?: Date | null;

  @Index()
  @Column({ type: 'timestamp', nullable: true })
  expiresAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  deletedAt?: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
