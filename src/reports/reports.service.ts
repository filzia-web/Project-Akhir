
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Payment } from '../entities/payment.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
  ) {}

  // Laporan pendapatan bulanan
  async getMonthlyIncome(
    year: number,
    month: number,
    userId: string,
  ) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;

    const endDate = new Date(Date.UTC(year, month, 1))
      .toISOString()
      .substring(0, 10);

    // Mengambil transaksi berdasarkan tanggal pembayaran
    const payments = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.rental', 'rental')
      .innerJoin('rental.room', 'room')
      .innerJoin('room.property', 'property')
      .where('property.userId = :userId', { userId })
      .andWhere('payment.paymentDate >= :startDate', {
        startDate,
      })
      .andWhere('payment.paymentDate < :endDate', {
        endDate,
      })
      .andWhere('payment.status = :status', {
        status: 'PAID',
      })
      .getMany();

    // Menghitung pendapatan dalam satuan sen
    const totalIncome = payments.reduce(
      (total, payment) =>
        total + Math.round(Number(payment.amount) * 100),
      0,
    );

    const cashIncome = payments
      .filter((payment) => payment.paymentMethod === 'CASH')
      .reduce(
        (total, payment) =>
          total + Math.round(Number(payment.amount) * 100),
        0,
      );

    const transferIncome = payments
      .filter((payment) => payment.paymentMethod === 'TRANSFER')
      .reduce(
        (total, payment) =>
          total + Math.round(Number(payment.amount) * 100),
        0,
      );

    return {
      year,
      month,
      totalTransactions: payments.length,
      totalIncome: totalIncome / 100,
      cashIncome: cashIncome / 100,
      transferIncome: transferIncome / 100,
    };
  }
}
