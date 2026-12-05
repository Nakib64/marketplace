import { Role } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
import { normalizeCustomerRole } from '../utils/account-type.util.js';

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  password: string;

  @Transform(({ value }) => normalizeCustomerRole(value) ?? value)
  @IsIn([Role.CLIENT, Role.FREELANCER, 'BUYER', 'SUPPLIER'], {
    message: 'Account role must be BUYER or SUPPLIER.',
  })
  role: Role;
}
