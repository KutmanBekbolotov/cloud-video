import { Controller, Put, Param, Req, Post, Body } from '@nestjs/common';
import { UploadService } from './upload.service';
import { CompleteUploadDto } from './dto/complete-upload.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Uploads')
@Controller('uploads')
export class UploadController {
  constructor(private readonly service: UploadService) {}

  @Put(':uploadId/parts/:partNumber')
  async putPart(
    @Param('uploadId') uploadId: string,
    @Param('partNumber') partNumber: string,
    @Req() req: any,
  ) {
    return this.service.putPartStream(uploadId, Number(partNumber), req);
  }

  @Post(':uploadId/complete')
  complete(@Param('uploadId') uploadId: string, @Body() dto: CompleteUploadDto) {
    return this.service.complete(uploadId, dto.totalParts);
  }
}
