import { WithdrawalMethod } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class RequestWithdrawalDto {
  @IsNotEmpty()
  @IsNumber({}, { message: 'amount must be a number' })
  @Min(25, { message: 'Minimum withdrawal amount is $25 USD' })
  amount: number;

  @IsNotEmpty()
  @IsEnum(WithdrawalMethod, { message: 'method must be STRIPE_CONNECT, ACH, WIRE_TRANSFER, or CORPORATE_CHEQUE' })
  method: WithdrawalMethod;

  @IsString()
  @IsNotEmpty({ message: 'accountNumber or Stripe Connect ID is required' })
  accountNumber: string;
}
