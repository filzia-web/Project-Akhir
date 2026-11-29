
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Property } from '../entities/property.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property)
    private readonly propertyRepository: Repository<Property>,
  ) {}

  // menambah bangunan kost
  async create(
    createPropertyDto: CreatePropertyDto,
    userId: string,
  ): Promise<Property> {
    const property = this.propertyRepository.create({
      ...createPropertyDto,
      userId,
    });

    return this.propertyRepository.save(property);
  }

  // menampilkan semua bangunan milik pemilik
  async findAll(userId: string): Promise<Property[]> {
    return this.propertyRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  // mencari satu bangunan berdasarkan id dan pemilik
  async findOne(id: string, userId: string): Promise<Property> {
    const property = await this.propertyRepository.findOne({
      where: { id, userId },
    });

    if (!property) {
      throw new NotFoundException(
        'Data bangunan kost tidak ditemukan',
      );
    }

    return property;
  }

  // mengubah data bangunan kost
  async update(
    id: string,
    updatePropertyDto: UpdatePropertyDto,
    userId: string,
  ): Promise<Property> {
    const property = await this.findOne(id, userId);

    Object.assign(property, updatePropertyDto);

    return this.propertyRepository.save(property);
  }

  // menghapus data bangunan kost
  async remove(id: string, userId: string): Promise<void> {
    const property = await this.findOne(id, userId);

    await this.propertyRepository.remove(property);
  }
}
