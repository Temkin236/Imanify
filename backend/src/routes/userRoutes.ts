import { Router } from 'express';
import { getProfile, postActivity } from '../controllers/userController.js';

import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/profile', getProfile);
router.post('/activity', postActivity);

export default router;
