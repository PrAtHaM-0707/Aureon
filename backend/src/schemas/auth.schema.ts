import { z } from 'zod';

const nameRegex = /^[a-zA-Z\s'-]+$/;

export const registerSchema = z.object({
  body: z.object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must be at least 2 characters')
      .max(50, 'First name must be at most 50 characters')
      .regex(nameRegex, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
    lastName: z
      .string()
      .trim()
      .min(2, 'Last name must be at least 2 characters')
      .max(50, 'Last name must be at most 50 characters')
      .regex(nameRegex, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be at most 100 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    credential: z.string().min(1, 'Google credential token is required'),
  }),
});

const addressItemSchema = z.object({
  _id: z.string().optional(),
  name: z.string().trim().min(2, 'Name is required').max(80),
  phone: z.string().trim().regex(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
  address: z.string().trim().min(5, 'Address is required').max(300),
  city: z.string().trim().min(2, 'City/District/Town is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  type: z.enum(['Home', 'Work']),
  isDefault: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().trim().min(2).max(50).optional(),
    lastName: z.string().trim().min(2).max(50).optional(),
    phone: z.string().trim().regex(/^[0-9]{10}$/, 'Mobile number must be 10 digits').or(z.literal('')).optional(),
    gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).or(z.literal('')).optional(),
    addresses: z.array(addressItemSchema).max(3, 'You can add up to 3 addresses').optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  }),
});
