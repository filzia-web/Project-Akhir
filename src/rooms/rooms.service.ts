
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { Room } from '../entities/room.entity';
import { Property } from '../entities/property.entity';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Property)
    private readonly propertyRepository: Repository<Property>,
  ) {}

  // menambahkan kamar
  async create(
    createRoomDto: CreateRoomDto,
    userId: string,
  ): Promise<Room> {
    const property = await this.propertyRepository.findOne({
      where: {
        id: createRoomDto.propertyId,
        userId,
      },
    });

    if (!property) {
      throw new NotFoundException(
        'Bangunan kost tidak ditemukan',
      );
    }

    const room = this.roomRepository.create({
      ...createRoomDto,
      price: String(createRoomDto.price),
    });

    return this.roomRepository.save(room);
  }

  // menampilkan semua kamar milik pemilik
  async findAll(userId: string): Promise<Room[]> {
    return this.roomRepository.find({
      where: {
        property: {
          userId,
        },
      },
      relations: {
        property: true,
        roomType: true,
      },
      order: {
        roomCode: 'ASC',
      },
    });
  }

  // menampilkan satu kamar berdasarkan id
  async findOne(
    id: string,
    userId: string,
  ): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: {
        id,
        property: {
          userId,
        },
      },
      relations: {
        property: true,
        roomType: true,
      },
    });

    if (!room) {
      throw new NotFoundException(
        'Data kamar tidak ditemukan',
      );
    }

    return room;
  }

  // mengubah data kamar
  async update(
    id: string,
    updateRoomDto: UpdateRoomDto,
    userId: string,
  ): Promise<Room> {
    const room = await this.findOne(id, userId);

    if (updateRoomDto.propertyId) {
      const property = await this.propertyRepository.findOne({
        where: {
          id: updateRoomDto.propertyId,
          userId,
        },
      });

      if (!property) {
        throw new NotFoundException(
          'Bangunan kost tidak ditemukan',
        );
      }
    }

    Object.assign(room, updateRoomDto);

    if (updateRoomDto.price !== undefined) {
      room.price = String(updateRoomDto.price);
    }

    return this.roomRepository.save(room);
  }

  // menghapus kamar
  async remove(
    id: string,
    userId: string,
  ): Promise<void> {
    const room = await this.findOne(id, userId);

    await this.roomRepository.remove(room);
  }
}
