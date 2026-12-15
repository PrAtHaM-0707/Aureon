// src/models/User.model.ts
import mongoose, { HydratedDocument } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  googleId?: string;
  authProvider?: 'local' | 'google';
  avatar?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  addresses?: Array<{
    _id?: mongoose.Types.ObjectId;
    name: string;
    phone: string;
    pincode: string;
    address: string;
    city: string;
    state: string;
    type: 'Home' | 'Work';
    isDefault?: boolean;
  }>;
  lastLogin?: Date;
  cart: Array<{
    product: mongoose.Types.ObjectId;
    size: number;
    quantity: number;
  }>;
  wishlist?: mongoose.Types.ObjectId[];
}

export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new mongoose.Schema<IUser, unknown, IUserMethods>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: false,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    googleId: {
      type: String,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    avatar: String,
    phone: { type: String, trim: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    },
    addresses: [
      {
        name: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        pincode: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        state: { type: String, required: true, trim: true },
        type: { type: String, enum: ['Home', 'Work'], default: 'Home' },
        isDefault: { type: Boolean, default: false },
      },
    ],
    lastLogin: Date,
    cart: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        size: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1, default: 1 },
      }
    ],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

// Hash password
userSchema.pre<UserDocument>('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  const saltRounds = 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
});

// Compare password
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<
  IUser,
  mongoose.Model<IUser, unknown, IUserMethods>
>('User', userSchema);