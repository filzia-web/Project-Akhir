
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

import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Rooms')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  // POST /rooms
  @Post()
  create(
    @Body() createRoomDto: CreateRoomDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.roomsService.create(createRoomDto, user.id);
  }

  // GET /rooms
  @Get()
  findAll(
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.roomsService.findAll(user.id);
  }

  // GET /rooms/:id
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.roomsService.findOne(id, user.id);
  }

  // PATCH /rooms/:id
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.roomsService.update(id, updateRoomDto, user.id);
  }

  // DELETE /rooms/:id
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.roomsService.remove(id, user.id);
  }
}
