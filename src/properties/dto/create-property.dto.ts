import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreatePropertyDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name: string

    @IsString()
    @IsNotEmpty()
    address: string

    @IsOptional()
    @IsString()
    description?: string
}
