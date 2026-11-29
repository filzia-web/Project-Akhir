import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateRoomTypeDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string

    @IsOptional()
    @IsString()
    description?: string
}
