import { IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength, Min } from "class-validator";

export class CreateRoomDto {
    @IsUUID()
    @IsNotEmpty()
    propertyId: string

    @IsUUID()
    @IsNotEmpty()
    roomTypeId: string

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    roomCode: string

    @IsNumber()
    @Min(0)
    price: number

    @IsOptional()
    @IsInt()
    @Min(1)
    capacity?: number

    @IsOptional()
    @IsIn(['AVAILABLE', 'BOOKED', 'OCCUPIED', 'MAINTENANCE'])
    status?: string

}
