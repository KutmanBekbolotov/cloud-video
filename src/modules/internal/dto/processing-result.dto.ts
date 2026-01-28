import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { VideoStatus } from '../../../common/enums/video-status.enum';

export class ProcessingResultDto {
  @IsEnum(VideoStatus)
  status: VideoStatus;

  @IsOptional()
  @IsString()
  processedKey?: string;

  @IsOptional()
  @IsString()
  thumbKey?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationSec?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  width?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  height?: number;

  @IsOptional()
  @IsNumber()
  fps?: number;

  @IsOptional()
  @IsString()
  processedAt?: string; 

  @IsOptional()
  @IsString()
  errorCode?: string;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}
