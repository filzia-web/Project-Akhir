
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Rental } from '../entities/rental.entity';
import { Room } from '../entities/room.entity';
import { Tenant } from '../entities/tenant.entity';
import { Booking } from '../entities/booking.entity';

import { CreateRentalDto } from './dto/create-rental.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';

@Injectable()
export class RentalsService {
  constructor(
    @InjectRepository(Rental)
    private readonly rentalRepository: Repository<Rental>,

    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,

    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  // Memeriksa bentrok tanggal penyewaan
  private async checkRentalOverlap(
    roomId: string,
    startDate: string,
    endDate: string | null,
    excludeId?: string,
  ): Promise<void> {
    const query = this.rentalRepository
      .createQueryBuilder('rental')
      .where('rental.roomId = :roomId', { roomId })
      .andWhere('rental.status = :status', {
        status: 'ACTIVE',
      })
      .andWhere(
        '(rental.endDate IS NULL OR rental.endDate >= :startDate)',
        { startDate },
      );

    if (endDate) {
      query.andWhere('rental.startDate <= :endDate', {
        endDate,
      });
    }

    if (excludeId) {
      query.andWhere('rental.id != :excludeId', {
        excludeId,
      });
    }

    const overlappingRental = await query.getOne();

    if (overlappingRental) {
      throw new ConflictException(
        'Kamar sudah memiliki penyewaan pada periode tersebut',
      );
    }
  }

  // Memperbarui status kamar berdasarkan rental dan booking
  private async updateRoomStatus(roomId: string): Promise<void> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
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

  // Membuat penyewaan baru
  async create(
    createRentalDto: CreateRentalDto,
    userId: string,
  ): Promise<Rental> {
    const room = await this.roomRepository.findOne({
      where: {
        id: createRentalDto.roomId,
        property: { userId },
      },
    });

    if (!room) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    const tenant = await this.tenantRepository.findOne({
      where: {
        id: createRentalDto.tenantId,
        userId,
      },
    });

    if (!tenant) {
      throw new NotFoundException(
        'Data penghuni tidak ditemukan',
      );
    }

    // Mencari booking yang sudah dikonfirmasi
    let confirmedBooking: Booking | null = null;

    if (room.status === 'BOOKED') {
      confirmedBooking = await this.bookingRepository.findOne({
        where: {
          roomId: room.id,
          status: 'CONFIRMED',
        },
      });

      if (!confirmedBooking) {
        throw new ConflictException(
          'Booking kamar tidak ditemukan',
        );
      }
    } else if (room.status !== 'AVAILABLE') {
      throw new ConflictException(
        'Kamar tidak tersedia untuk disewa',
      );
    }

    if (createRentalDto.occupantCount > room.capacity) {
      throw new BadRequestException(
        'Jumlah penghuni melebihi kapasitas kamar',
      );
    }

    if (
      createRentalDto.endDate &&
      createRentalDto.endDate < createRentalDto.startDate
    ) {
      throw new BadRequestException(
        'Tanggal selesai tidak boleh sebelum tanggal mulai',
      );
    }

    await this.checkRentalOverlap(
      createRentalDto.roomId,
      createRentalDto.startDate,
      createRentalDto.endDate ?? null,
    );

    const rental = this.rentalRepository.create({
      ...createRentalDto,
      monthlyPrice: String(createRentalDto.monthlyPrice),
      status: 'ACTIVE',
    });

    const savedRental = await this.rentalRepository.save(rental);

    // Booking selesai karena sudah menjadi penyewaan
    if (confirmedBooking) {
      confirmedBooking.status = 'COMPLETED';
      await this.bookingRepository.save(confirmedBooking);
    }

    // Kamar sekarang sedang ditempati
    room.status = 'OCCUPIED';
    await this.roomRepository.save(room);

    return this.findOne(savedRental.id, userId);
  }

  // Menampilkan semua penyewaan milik pemilik
  async findAll(userId: string): Promise<Rental[]> {
    return this.rentalRepository
      .createQueryBuilder('rental')
      .innerJoinAndSelect('rental.room', 'room')
      .innerJoin('room.property', 'property')
      .innerJoinAndSelect('rental.tenant', 'tenant')
      .where('property.userId = :userId', { userId })
      .andWhere('tenant.userId = :userId', { userId })
      .orderBy('rental.startDate', 'DESC')
      .getMany();
  }

  // Menampilkan satu penyewaan
  async findOne(id: string, userId: string): Promise<Rental> {
    const rental = await this.rentalRepository
      .createQueryBuilder('rental')
      .innerJoinAndSelect('rental.room', 'room')
      .innerJoin('room.property', 'property')
      .innerJoinAndSelect('rental.tenant', 'tenant')
      .where('rental.id = :id', { id })
      .andWhere('property.userId = :userId', { userId })
      .andWhere('tenant.userId = :userId', { userId })
      .getOne();

    if (!rental) {
      throw new NotFoundException(
        'Data penyewaan tidak ditemukan',
      );
    }

    return rental;
  }

  // Mengubah data penyewaan
  async update(
    id: string,
    updateRentalDto: UpdateRentalDto,
    userId: string,
  ): Promise<Rental> {
    const rental = await this.findOne(id, userId);

    if (rental.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Hanya penyewaan aktif yang dapat diubah',
      );
    }

    const newRoomId = updateRentalDto.roomId ?? rental.roomId;

    const newRoom = await this.roomRepository.findOne({
      where: {
        id: newRoomId,
        property: { userId },
      },
    });

    if (!newRoom) {
      throw new NotFoundException('Kamar tidak ditemukan');
    }

    if (updateRentalDto.tenantId) {
      const tenant = await this.tenantRepository.findOne({
        where: {
          id: updateRentalDto.tenantId,
          userId,
        },
      });

      if (!tenant) {
        throw new NotFoundException(
          'Data penghuni tidak ditemukan',
        );
      }
    }

    const newStartDate =
      updateRentalDto.startDate ?? rental.startDate;

    const newEndDate =
      updateRentalDto.endDate !== undefined
        ? updateRentalDto.endDate
        : rental.endDate;

    const newOccupantCount =
      updateRentalDto.occupantCount ?? rental.occupantCount;

    if (newOccupantCount > newRoom.capacity) {
      throw new BadRequestException(
        'Jumlah penghuni melebihi kapasitas kamar',
      );
    }

    if (newEndDate && newEndDate < newStartDate) {
      throw new BadRequestException(
        'Tanggal selesai tidak boleh sebelum tanggal mulai',
      );
    }

    if (
      newRoomId !== rental.roomId &&
      newRoom.status !== 'AVAILABLE'
    ) {
      throw new ConflictException(
        'Kamar baru tidak tersedia',
      );
    }

    await this.checkRentalOverlap(
      newRoomId,
      newStartDate,
      newEndDate,
      id,
    );

    const oldRoomId = rental.roomId;

    Object.assign(rental, updateRentalDto, {
      endDate: newEndDate,
      monthlyPrice:
        updateRentalDto.monthlyPrice !== undefined
          ? String(updateRentalDto.monthlyPrice)
          : rental.monthlyPrice,
    });

    await this.rentalRepository.save(rental);

    if (oldRoomId !== newRoomId) {
      await this.updateRoomStatus(oldRoomId);

      newRoom.status = 'OCCUPIED';
      await this.roomRepository.save(newRoom);
    }

    return this.findOne(id, userId);
  }

  // Menyelesaikan penyewaan
  async complete(id: string, userId: string): Promise<Rental> {
    const rental = await this.findOne(id, userId);

    if (rental.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Hanya penyewaan aktif yang bisa diselesaikan',
      );
    }

    const dateParts = new Intl.DateTimeFormat('en', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const year = dateParts.find(
      (part) => part.type === 'year',
    )?.value;

    const month = dateParts.find(
      (part) => part.type === 'month',
    )?.value;

    const day = dateParts.find(
      (part) => part.type === 'day',
    )?.value;

    const today = `${year}-${month}-${day}`;

    if (today < rental.startDate) {
      throw new BadRequestException(
        'Penyewaan belum dimulai sehingga belum bisa diselesaikan',
      );
    }

    rental.status = 'COMPLETED';
    rental.endDate = today;

    await this.rentalRepository.save(rental);

    await this.updateRoomStatus(rental.roomId);

    return this.findOne(id, userId);
  }

  // Membatalkan penyewaan tanpa menghapus riwayat
  async remove(id: string, userId: string): Promise<Rental> {
    const rental = await this.findOne(id, userId);

    if (rental.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Hanya penyewaan aktif yang dapat dibatalkan',
      );
    }

    rental.status = 'CANCELLED';
    await this.rentalRepository.save(rental);

    await this.updateRoomStatus(rental.roomId);

    return this.findOne(id, userId);
  }
}
