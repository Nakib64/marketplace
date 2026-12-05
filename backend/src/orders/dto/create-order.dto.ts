import { Incoterms, OrderPaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateOrderFromQuoteDto {
  @IsString()
  @IsNotEmpty()
  quoteId: string;

  @IsOptional()
  @IsEnum(OrderPaymentMethod)
  paymentMethod?: OrderPaymentMethod;
}

export class CreateDirectOrderDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  deliveryCity: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  deliveryAddress: string;

  @IsOptional()
  @IsEnum(Incoterms)
  incoterms?: Incoterms;

  @IsOptional()
  @IsEnum(OrderPaymentMethod)
  paymentMethod?: OrderPaymentMethod;
}
