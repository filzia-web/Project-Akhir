
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePaymentDto {
  @IsUUID()
  @IsNotEmpty()
  rentalId: string;

  @IsNumber()
  @Min(1)
  amount: number;

  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @IsDateString()
  billingMonth: string;

  @IsIn(['CASH', 'TRANSFER'])
  paymentMethod: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
