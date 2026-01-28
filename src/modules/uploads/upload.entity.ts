import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('upload_sessions')
export class UploadSession {
  @PrimaryGeneratedColumn('uuid')
  id: string; // это и есть uploadId

  @Index()
  @Column({ type: 'uuid' })
  videoId: string;

  @Index()
  @Column()
  orgId: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ type: 'int', nullable: true })
  totalParts?: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
