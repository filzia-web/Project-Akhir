import { IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsUUID, Min } from "class-validator";

export class CreateRentalDto {
    @IsUUID()
    roomId: string

    @IsUUID()
    tenantId: string

    @IsDateString()
    startDate: string

    @IsOptional()
    @IsDateString()
    endDate?: string

    @IsNumber()
    @Min(1)
    monthlyPrice: number

    @IsInt()
    @Min(1)
    occupantCount: number
}
