
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Payment } from '../entities/payment.entity';
import { Rental } from '../entities/rental.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Rental)
    private readonly rentalRepository: Repository<Rental>,
  ) {}

  // Mengubah tanggal menjadi awal bulan
  private normalizeBillingMonth(date: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException(
        'Format bulan harus menggunakan YYYY-MM-DD',
      );
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().substring(0, 10) !== date
    ) {
      throw new BadRequestException('Tanggal bulan tidak valid');
    }

    return `${date.substring(0, 7)}-01`;
  }

  // Menghitung total pembayaran pada bulan tertentu
  private async getTotalPaid(
    rentalId: string,
    billingMonth: string,
    excludeId?: string,
  ): Promise<number> {
    const query = this.paymentRepository
      .createQueryBuilder('payment')
      .select('COALESCE(SUM(payment.amount), 0)', 'total')
      .where('payment.rentalId = :rentalId', { rentalId })
      .andWhere('payment.billingMonth = :billingMonth', {
        billingMonth,
      })
      .andWhere('payment.status = :status', { status: 'PAID' });

    if (excludeId) {
      query.andWhere('payment.id != :excludeId', { excludeId });
    }

    const result = await query.getRawOne();

    return Number(result.total);
  }

  // Mencatat transaksi pembayaran baru
  async create(
    createPaymentDto: CreatePaymentDto,
    userId: string,
  ): Promise<Payment> {
    const rental = await this.rentalRepository.findOne({
      where: {
        id: createPaymentDto.rentalId,
        room: { property: { userId } },
      },
    });

    if (!rental) {
      throw new NotFoundException('Data penyewaan tidak ditemukan');
    }

    if (rental.status === 'CANCELLED') {
      throw new BadRequestException(
        'Penyewaan yang dibatalkan tidak dapat menerima pembayaran',
      );
    }

    const billingMonth = this.normalizeBillingMonth(
      createPaymentDto.billingMonth,
    );

    const totalPaid = await this.getTotalPaid(
      rental.id,
      billingMonth,
    );

    const monthlyPrice = Number(rental.monthlyPrice);

    const remaining =
      Math.round(monthlyPrice * 100) -
      Math.round(totalPaid * 100);

    const paymentAmount = Math.round(
      createPaymentDto.amount * 100,
    );

    if (paymentAmount > remaining) {
      throw new ConflictException(
        `Pembayaran melebihi sisa tagihan. Sisa tagihan: ${remaining / 100}`,
      );
    }

    if (paymentAmount <= 0) {
      throw new BadRequestException(
        'Nominal pembayaran harus lebih dari nol',
      );
    }

    const payment = this.paymentRepository.create({
      ...createPaymentDto,
      amount: String(createPaymentDto.amount),
      billingMonth,
      status: 'PAID',
    });

    return this.paymentRepository.save(payment);
  }

  // Menampilkan semua transaksi milik pemilik
  async findAll(userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: {
        rental: {
          room: {
            property: { userId },
          },
        },
      },
      relations: {
        rental: true,
      },
      order: {
        billingMonth: 'DESC',
        paymentDate: 'DESC',
      },
    });
  }

  // Menampilkan satu transaksi milik pemilik
  async findOne(id: string, userId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: {
        id,
        rental: {
          room: {
            property: { userId },
          },
        },
      },
      relations: {
        rental: true,
      },
    });

    if (!payment) {
      throw new NotFoundException(
        'Data pembayaran tidak ditemukan',
      );
    }

    return payment;
  }

  // Mengubah transaksi pembayaran
  async update(
    id: string,
    updatePaymentDto: UpdatePaymentDto,
    userId: string,
  ): Promise<Payment> {
    const payment = await this.findOne(id, userId);

    const rentalId = updatePaymentDto.rentalId ?? payment.rentalId;

    const rental = await this.rentalRepository.findOne({
      where: {
        id: rentalId,
        room: { property: { userId } },
      },
    });

    if (!rental) {
      throw new NotFoundException('Data penyewaan tidak ditemukan');
    }

    if (rental.status === 'CANCELLED') {
      throw new BadRequestException(
        'Penyewaan yang dibatalkan tidak dapat menerima pembayaran',
      );
    }

    const billingMonth = this.normalizeBillingMonth(
      updatePaymentDto.billingMonth ?? payment.billingMonth,
    );

    const amount =
      updatePaymentDto.amount ?? Number(payment.amount);

    const totalPaid = await this.getTotalPaid(
      rentalId,
      billingMonth,
      payment.id,
    );

    const remaining =
      Math.round(Number(rental.monthlyPrice) * 100) -
      Math.round(totalPaid * 100);

    if (Math.round(amount * 100) > remaining) {
      throw new ConflictException(
        'Perubahan nominal melebihi sisa tagihan',
      );
    }

    if (amount <= 0) {
      throw new BadRequestException(
        'Nominal pembayaran harus lebih dari nol',
      );
    }

    Object.assign(payment, {
      ...updatePaymentDto,
      rentalId,
      billingMonth,
      amount: String(amount),
      status: 'PAID',
    });

    return this.paymentRepository.save(payment);
  }

  // Melihat ringkasan tagihan bulanan
  async getMonthlySummary(
    rentalId: string,
    billingMonth: string,
    userId: string,
  ) {
    const rental = await this.rentalRepository.findOne({
      where: {
        id: rentalId,
        room: { property: { userId } },
      },
    });

    if (!rental) {
      throw new NotFoundException(
        'Data penyewaan tidak ditemukan',
      );
    }

    const normalizedMonth =
      this.normalizeBillingMonth(billingMonth);

    const monthlyPrice = Number(rental.monthlyPrice);

    const totalPaid = await this.getTotalPaid(
      rentalId,
      normalizedMonth,
    );

    const monthlyPriceCents = Math.round(monthlyPrice * 100);
    const totalPaidCents = Math.round(totalPaid * 100);

    const remaining = Math.max(
      0,
      monthlyPriceCents - totalPaidCents,
    ) / 100;

    let status: string;

    if (totalPaidCents === 0) {
      status = 'UNPAID';
    } else if (totalPaidCents < monthlyPriceCents) {
      status = 'PARTIAL';
    } else {
      status = 'PAID';
    }

    return {
      rentalId,
      billingMonth: normalizedMonth,
      monthlyPrice: monthlyPriceCents / 100,
      totalPaid: totalPaidCents / 100,
      remaining,
      status,
    };
  }

  // Menjaga riwayat transaksi agar tidak terhapus
  async remove(id: string, userId: string): Promise<never> {
    await this.findOne(id, userId);

    throw new BadRequestException(
      'Transaksi pembayaran tidak dapat dihapus agar riwayat tetap tersimpan',
    );
  }
}
