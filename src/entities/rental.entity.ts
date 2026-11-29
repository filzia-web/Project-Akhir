import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Tenant } from "./tenant.entity";
import { Room } from "./room.entity";

@Entity('rentals')
export class Rental {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column({ name: 'room_id', type: 'uuid' })
    roomId: string

    @Column({ name:'tenant_id', type: 'uuid'})
    tenantId: string

    @Column({ name: 'start_date', type: 'date' })
    startDate: string

    @Column({ name: 'end_date', type: 'date', nullable: true })
    endDate: string | null

    @Column({ name: 'monthly_price', type: 'decimal', precision: 12, scale: 2 })
    monthlyPrice: string

    @Column({ name: 'occupant_count', type: 'integer', default: 1 })
    occupantCount: number

    @Column({ type: 'varchar', length: 20, default: 'ACTIVE' })
    status: string

    // relasi ke room
    @ManyToOne(() => Room)
    @JoinColumn({ name: 'room_id' })
    room: Room

    // relasi ke tenant
    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date
}