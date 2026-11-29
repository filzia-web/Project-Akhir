import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

export class CreateBookingDto {
    @IsUUID()
    roomId: string

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    prospectiveTenantName: string

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    phone: string

    @IsDateString()
    plannedStartDate: string

    @IsOptional()
    @IsString()
    notes?: string
}
