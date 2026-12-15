import express from 'express';
import { register, login, googleAuth, getMe, changePassword, deleteAccount, updateProfile, getWishlist, toggleWishlist } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema, googleAuthSchema, changePasswordSchema, updateProfileSchema } from '../schemas/auth.schema';

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/google', validate(googleAuthSchema), googleAuth);
router.get('/me', protect, getMe);
router.patch('/update-profile', protect, validate(updateProfileSchema), updateProfile);
router.patch('/change-password', protect, validate(changePasswordSchema), changePassword);
router.delete('/delete-account', protect, deleteAccount);
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, toggleWishlist);

export default router;