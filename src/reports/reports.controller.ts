
import {
  Controller,
  Get,
  Query,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';

import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  @Get('monthly-income')
  getMonthlyIncome(
    @Query('year') year: string,
    @Query('month') month: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    const selectedYear = Number(year);
    const selectedMonth = Number(month);

    if (
      !Number.isInteger(selectedYear) ||
      !Number.isInteger(selectedMonth) ||
      selectedYear < 2000 ||
      selectedMonth < 1 ||
      selectedMonth > 12
    ) {
      throw new BadRequestException(
        'Tahun atau bulan tidak valid',
      );
    }

    return this.reportsService.getMonthlyIncome(
      selectedYear,
      selectedMonth,
      user.id,
    );
  }
}
