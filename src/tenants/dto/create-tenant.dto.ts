import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateTenantDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    phone: string

    @IsOptional()
    @IsString()
    address?: string

    @IsOptional()
    @IsString()
    @MaxLength(30)
    identityNumber?: string

    @IsOptional()
    @IsString()
    @MaxLength(100)
    occupation?: string
}
