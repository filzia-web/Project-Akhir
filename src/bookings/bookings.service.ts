
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Booking } from '../entities/booking.entity';
import { Room } from '../entities/room.entity';
import { Rental } from '../entities/rental.entity';

import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,

    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Rental)
    private readonly rentalRepository: Repository<Rental>,
  ) {}

  // Memeriksa apakah kamar masih memiliki booking aktif
  private async checkActiveBooking(
    roomId: string,
    excludeId?: string,
  ): Promise<void> {
    const query = this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.roomId = :roomId', { roomId })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ['PENDING', 'CONFIRMED'],
      });

    if (excludeId) {
      query.andWhere('booking.id != :excludeId', {
        excludeId,
      });
    }

    const existingBooking = await query.getOne();

    if (existingBooking) {
      throw new ConflictException(
        'Kamar sudah memiliki booking yang belum selesai',
      );
    }
  }

  // Memeriksa bentrok dengan rental aktif
  private async checkRentalConflict(
    roomId: string,
    startDate: string,
  ): Promise<void> {
    const rentalConflict = await this.rentalRepository
      .createQueryBuilder('rental')
      .where('rental.roomId = :roomId', { roomId })
      .andWhere('rental.status = :status', {
        status: 'ACTIVE',
      })
      .andWhere(
        '(rental.endDate IS NULL OR rental.endDate >= :startDate)',
        { startDate },
      )
      .getOne();

    if (rentalConflict) {
      throw new ConflictException(
        'Kamar masih memiliki penyewaan pada tanggal booking',
      );
    }
  }

  // Memperbarui status kamar
  private async updateRoomStatus(roomId: string): Promise<void> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    // Mempertahankan status maintenance
    if (room.status === 'MAINTENANCE') {
      return;
    }

    const activeRental = await this.rentalRepository.findOne({
      where: {
        roomId,
        status: 'ACTIVE',
      },
    });

    const confirmedBooking = await this.bookingRepository.findOne({
      where: {
        roomId,
        status: 'CONFIRMED',
      },
    });

    if (activeRental) {
      room.status = 'OCCUPIED';
    } else if (confirmedBooking) {
      room.status = 'BOOKED';
    } else {
      room.status = 'AVAILABLE';
    }

    await this.roomRepository.save(room);
  }

  // Membuat booking baru
  async create(
    createBookingDto: CreateBookingDto,
    userId: string,
  ): Promise<Booking> {
    const room = await this.roomRepository.findOne({
      where: {
        id: createBookingDto.roomId,
        property: { userId },
      },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    if (room.status !== 'AVAILABLE') {
      throw new ConflictException(
        'Kamar tidak tersedia untuk booking',
      );
    }

    await this.checkActiveBooking(room.id);

    await this.checkRentalConflict(
      room.id,
      createBookingDto.plannedStartDate,
    );

    const booking = this.bookingRepository.create({
      ...createBookingDto,
      status: 'PENDING',
    });

    const savedBooking = await this.bookingRepository.save(booking);

    return this.findOne(savedBooking.id, userId);
  }

  // Menampilkan semua booking milik pemilik
  async findAll(userId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: {
        room: { property: { userId } },
      },
      relations: {
        room: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Menampilkan satu booking milik pemilik
  async findOne(id: string, userId: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: {
        id,
        room: { property: { userId } },
      },
      relations: {
        room: true,
      },
    });

    if (!booking) {
      throw new NotFoundException(
        'Data pemesanan tidak ditemukan',
      );
    }

    return booking;
  }

  // Mengubah data booking yang masih pending
  async update(
    id: string,
    updateBookingDto: UpdateBookingDto,
    userId: string,
  ): Promise<Booking> {
    const booking = await this.findOne(id, userId);

    if (booking.status !== 'PENDING') {
      throw new BadRequestException(
        'Hanya booking yang masih pending yang dapat diubah',
      );
    }

    const newRoomId =
      updateBookingDto.roomId ?? booking.roomId;

    const newStartDate =
      updateBookingDto.plannedStartDate ??
      booking.plannedStartDate;

    const room = await this.roomRepository.findOne({
      where: {
        id: newRoomId,
        property: { userId },
      },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    if (
      newRoomId !== booking.roomId &&
      room.status !== 'AVAILABLE'
    ) {
      throw new ConflictException('Kamar tidak tersedia');
    }

    await this.checkActiveBooking(newRoomId, id);

    await this.checkRentalConflict(
      newRoomId,
      newStartDate,
    );

    Object.assign(booking, updateBookingDto);

    await this.bookingRepository.save(booking);

    return this.findOne(id, userId);
  }

  // Mengonfirmasi booking
  async confirm(id: string, userId: string): Promise<Booking> {
    const booking = await this.findOne(id, userId);

    if (booking.status !== 'PENDING') {
      throw new BadRequestException(
        'Hanya booking pending yang dapat dikonfirmasi',
      );
    }

    const room = await this.roomRepository.findOne({
      where: {
        id: booking.roomId,
        property: { userId },
      },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    if (room.status !== 'AVAILABLE') {
      throw new ConflictException(
        'Kamar sudah tidak tersedia',
      );
    }

    await this.checkRentalConflict(
      room.id,
      booking.plannedStartDate,
    );

    booking.status = 'CONFIRMED';

    await this.bookingRepository.save(booking);

    await this.updateRoomStatus(room.id);

    return this.findOne(id, userId);
  }

  // Membatalkan booking
  async cancel(id: string, userId: string): Promise<Booking> {
    const booking = await this.findOne(id, userId);

    if (
      booking.status !== 'PENDING' &&
      booking.status !== 'CONFIRMED'
    ) {
      throw new BadRequestException(
        'Booking ini tidak dapat dibatalkan',
      );
    }

    booking.status = 'CANCELLED';

    await this.bookingRepository.save(booking);

    await this.updateRoomStatus(booking.roomId);

    return this.findOne(id, userId);
  }

  // DELETE digunakan untuk membatalkan booking
  async remove(id: string, userId: string): Promise<Booking> {
    return this.cancel(id, userId);
  }
}
