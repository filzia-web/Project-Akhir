import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Property } from "./property.entity";
import { RoomType } from "./room-type.entity";

@Entity('rooms')
export class Room {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column({ name: 'property_id', type: 'uuid' })
    propertyId: string

    @Column({ name:  'room_type_id', type: 'uuid' })
    roomTypeId: string

    @Column({ name: 'room_code', type: 'varchar', length: 20 })
    roomCode: string

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    price: string

    @Column({ type: 'integer', default: 1 })
    capacity: number

    @Column({ type: 'varchar', length: 20, default: 'AVAILABLE' })
    status: string

    @ManyToOne(() => Property)
    @JoinColumn({ name: 'property_id' })
    property: Property

    @ManyToOne(() => RoomType)
    @JoinColumn({ name: 'room_type_id' })
    roomType: RoomType

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date
}