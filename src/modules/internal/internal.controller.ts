import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ServiceKeyGuard } from '../../common/guards/service-key.guard';
import { InternalService } from './internal.service';
import { ProcessingResultDto } from './dto/processing-result.dto';

@ApiTags('Internal')
@UseGuards(ServiceKeyGuard)
@Controller('internal')
export class InternalController {
  constructor(private readonly internalService: InternalService) {}

  @Patch('videos/:id/processing-result')
  apply(@Param('id') id: string, @Body() dto: ProcessingResultDto) {
    return this.internalService.applyProcessingResult(id, dto);
  }
}
