
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Tenant } from '../entities/tenant.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  // menambahkan data penghuni
  async create(
    createTenantDto: CreateTenantDto,
    userId: string,
  ): Promise<Tenant> {
    const tenant = this.tenantRepository.create({
      ...createTenantDto,
      userId,
    });

    return this.tenantRepository.save(tenant);
  }

  // menampilkan semua penghuni milik pemilik
  async findAll(userId: string): Promise<Tenant[]> {
    return this.tenantRepository.find({
      where: { userId },
      order: { name: 'ASC' },
    });
  }

  // menampilkan satu penghuni
  async findOne(id: string, userId: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id, userId },
    });

    if (!tenant) {
      throw new NotFoundException(
        'Data penyewa tidak ditemukan',
      );
    }

    return tenant;
  }

  // mengubah data penghuni
  async update(
    id: string,
    updateTenantDto: UpdateTenantDto,
    userId: string,
  ): Promise<Tenant> {
    const tenant = await this.findOne(id, userId);

    Object.assign(tenant, updateTenantDto);

    return this.tenantRepository.save(tenant);
  }

  // menghapus data penghuni
  async remove(id: string, userId: string): Promise<void> {
    const tenant = await this.findOne(id, userId);

    await this.tenantRepository.remove(tenant);
  }
}
