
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
import { RentalsService } from './rentals.service';
import { CreateRentalDto } from './dto/create-rental.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Rentals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rentals')
export class RentalsController {
  constructor(
    private readonly rentalsService: RentalsService,
  ) {}

  @Post()
  create(
    @Body() createRentalDto: CreateRentalDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.create(createRentalDto, user.id);
  }

  @Get()
  findAll(
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.findAll(user.id);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.findOne(id, user.id);
  }

  @Patch(':id/complete')
  complete(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.complete(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRentalDto: UpdateRentalDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.update(id, updateRentalDto, user.id);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.rentalsService.remove(id, user.id);
  }
}
