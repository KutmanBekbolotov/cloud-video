import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CompleteUploadDto {
  @IsInt()
  @Min(1)
  totalParts: number;

  @IsOptional()
  @IsString()
  sha256?: string;
}
