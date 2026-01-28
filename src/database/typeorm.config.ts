import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Video } from '../modules/videos/video.entity';
import { UploadSession } from '../modules/uploads/upload.entity';

export const typeOrmConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [Video, UploadSession],
  synchronize: false,
});
