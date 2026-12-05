import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password cannot be empty.'),
  remember: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
  role: z.enum(['BUYER', 'SUPPLIER', 'CLIENT', 'FREELANCER'], {
    message: 'Account role must be either BUYER or SUPPLIER.',
  }),
  terms: z.boolean().refine((val) => val === true, {
    message: 'You must accept the platform terms and escrow governance rules.',
  }),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
