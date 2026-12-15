// src/controllers/auth.controller.ts
import { Request, Response } from "express";
import User from "../models/User.model";
import jwt from "jsonwebtoken";
import Order from "../models/Order.model";
import { verifyGoogleToken } from "social-auth-kit";
import logger from "../utils/logger";

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
};

const formatUserResponse = (user: {
  _id: unknown;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatar?: string;
  phone?: string;
  gender?: string;
  addresses?: unknown[];
}) => ({
  id: user._id,
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  phone: user.phone || "",
  gender: user.gender || "",
  addresses: user.addresses || [],
});

export const register = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validation is now handled by Zod middleware

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password,
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Server error during registration" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validation handled by Zod middleware

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.password) {
      return res.status(401).json({
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    const token = generateToken(user._id.toString());

    res.json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (err: unknown) {
    logger.error("Login error:", err);
    res.status(500).json({ message: "Server error during login" });
  }
};

export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      logger.error("GOOGLE_CLIENT_ID is not configured in backend environment");
      return res.status(500).json({
        message: "Google Sign-In is not configured on the server",
      });
    }

    const googleUser = await verifyGoogleToken(credential, clientId);
    if (!googleUser || !googleUser.email) {
      return res.status(401).json({ message: "Invalid Google account payload" });
    }

    const email = googleUser.email.toLowerCase().trim();
    let user = await User.findOne({ email });

    if (!user) {
      const nameParts = (googleUser.name || "").trim().split(/\s+/);
      const firstName = nameParts[0] || "User";
      const lastName = nameParts.slice(1).join(" ") || "Account";

      user = await User.create({
        firstName: firstName.slice(0, 50),
        lastName: lastName.slice(0, 50),
        email,
        googleId: googleUser.id,
        authProvider: "google",
        avatar: googleUser.picture,
        lastLogin: new Date(),
      });
    } else {
      user.lastLogin = new Date();
      if (!user.googleId && googleUser.id) {
        user.googleId = googleUser.id;
      }
      if (!user.avatar && googleUser.picture) {
        user.avatar = googleUser.picture;
      }
      await user.save();
    }

    const token = generateToken(user._id.toString());

    res.json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string };
    logger.error("Google auth error:", errorObj);

    if (errorObj?.code === "TOKEN_EXPIRED") {
      return res.status(401).json({
        message: "Google session expired. Please try signing in again.",
      });
    }

    return res.status(401).json({
      message: errorObj?.message || "Google authentication failed",
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: formatUserResponse(user),
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Server error retrieving user profile" });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both passwords are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user!.id).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: "Password changed successfully" });
  } catch (err: unknown) {
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteAccount = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete all orders belonging to this user
    await Order.deleteMany({ user: userId });

    // Delete the user
    await User.findByIdAndDelete(userId);

    res.json({ 
      success: true, 
      message: "Account and all your orders have been permanently deleted" 
    });
  } catch (err: unknown) {
    console.error('Delete account error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, gender, addresses } = req.body;

    if (
      firstName === undefined &&
      lastName === undefined &&
      phone === undefined &&
      gender === undefined &&
      addresses === undefined
    ) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const updates: Record<string, unknown> = {};

    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName !== undefined) updates.lastName = lastName.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (gender !== undefined && gender !== "") updates.gender = gender;
    if (addresses !== undefined) {
      if (addresses.length > 3) {
        return res.status(400).json({ message: "You can save up to 3 addresses" });
      }
      updates.addresses = addresses;
    }

    const user = await User.findByIdAndUpdate(req.user!.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      success: true,
      user: formatUserResponse(user),
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getWishlist = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id).populate("wishlist");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ success: true, wishlist: user.wishlist || [] });
  } catch (err) {
    console.error("Get wishlist error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const toggleWishlist = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const current = (user.wishlist || []).map((id) => id.toString());
    const exists = current.includes(productId);

    if (exists) {
      user.wishlist = (user.wishlist || []).filter(
        (id) => id.toString() !== productId
      );
    } else {
      user.wishlist = [...(user.wishlist || []), productId as never];
    }

    await user.save();
    await user.populate("wishlist");

    res.json({
      success: true,
      inWishlist: !exists,
      wishlist: user.wishlist || [],
    });
  } catch (err) {
    console.error("Toggle wishlist error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
