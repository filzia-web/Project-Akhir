
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';

import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  @Post()
  create(
    @Body() createPaymentDto: CreatePaymentDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.create(createPaymentDto, user.id);
  }

  @Get()
  findAll(
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.findAll(user.id);
  }

  @Get('summary/:rentalId')
  getMonthlySummary(
    @Param('rentalId') rentalId: string,
    @Query('month') month: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.getMonthlySummary(
      rentalId,
      month,
      user.id,
    );
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.update(id, updatePaymentDto, user.id);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.paymentsService.remove(id, user.id);
  }
}
