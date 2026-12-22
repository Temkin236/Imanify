import { Router } from 'express';
import { login, register, logoutUser } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/logout', logoutUser);

export default router;
