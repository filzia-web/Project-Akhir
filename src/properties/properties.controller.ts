
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Properties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('properties')
export class PropertiesController {
  constructor(
    private readonly propertiesService: PropertiesService,
  ) {}

  // POST /properties
  @Post()
  create(
    @Body() createPropertyDto: CreatePropertyDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.propertiesService.create(
      createPropertyDto,
      user.id,
    );
  }

  // GET /properties
  @Get()
  findAll(
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.propertiesService.findAll(user.id);
  }

  // GET /properties/:id
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.propertiesService.findOne(id, user.id);
  }

  // PATCH /properties/:id
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePropertyDto: UpdatePropertyDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.propertiesService.update(
      id,
      updatePropertyDto,
      user.id,
    );
  }

  // DELETE /properties/:id
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.propertiesService.remove(id, user.id);
  }
}
