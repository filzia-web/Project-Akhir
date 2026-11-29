import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RoomType } from '../entities/room-type.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType)
    private readonly roomTypesRepository: Repository<RoomType>,
  ) {}

  // menambah tipe kamar
  async create(createRoomTypeDto: CreateRoomTypeDto): Promise<RoomType> {
    const roomType = this.roomTypesRepository.create(createRoomTypeDto)

    return this.roomTypesRepository.save(roomType)
  }

  // menampilkan semua tipe kamar
  async findAll(): Promise<RoomType[]> {
    return this.roomTypesRepository.find({
      order: { name: 'ASC' },
    })
  }


  // menampilkan 1 tipe kamar berdasarkan id
  async findOne(id: string): Promise<RoomType> {
    const roomType =  await this.roomTypesRepository.findOne({
      where: { id },
    })

    if (!roomType) {
      throw new NotFoundException('Tipe kamar tidak ditemukan')
    }
    return roomType
  }

  // mengubah tipe kamar
  async update(
    id: string, 
    updateRoomTypeDto: UpdateRoomTypeDto
  ): Promise<RoomType> {

    const roomType = await this.findOne(id)

    Object.assign(roomType, updateRoomTypeDto)

    return this.roomTypesRepository.save(roomType)
  }

  // menghapus tipe kamar
async remove(id: string): Promise<void> {
  const roomType = await this.findOne(id);

  await this.roomTypesRepository.remove(roomType);
}
}
