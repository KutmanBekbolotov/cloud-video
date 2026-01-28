import { IsOptional, IsString } from 'class-validator';

export class CreateVideoDto {
  @IsString()
  orgId: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  eventTime?: string;

  @IsOptional()
  @IsString()
  originalFilename?: string;

  @IsOptional()
  @IsString()
  uploaderUserId?: string;
}
