import { Router } from 'express';
import { login, register, refreshSession, logoutUser } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/refresh', refreshSession);
router.post('/logout', logoutUser);

export default router;
