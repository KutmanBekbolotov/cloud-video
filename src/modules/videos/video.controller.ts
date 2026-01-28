import { Controller, Post, Get, Param, Body, Query, UseGuards } from '@nestjs/common';
import { VideoService } from './video.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { ListVideosDto } from './dto/list-videos.dto';
import { ServiceKeyGuard } from '../../common/guards/service-key.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Videos')
@Controller('videos')
export class VideoController {
  constructor(private readonly service: VideoService) {}

  @Post()
  create(@Body() dto: CreateVideoDto) {
    return this.service.create(dto);
  }

  @Get()
  list(@Query() dto: ListVideosDto) {
    return this.service.findAll(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/play-url')
  getPlayUrl(@Param('id') id: string) {
    return this.service.getPlayUrl(id);
  }

  @UseGuards(ServiceKeyGuard)
  @Get(':id/raw-url')
  getRawUrl(@Param('id') id: string) {
    return this.service.getRawUrl(id);
  }
}
