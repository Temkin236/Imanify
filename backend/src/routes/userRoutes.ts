import { Router } from 'express';
import {
  deleteBookmark,
  getBookmarks,
  getPrayers,
  getProfile,
  postActivity,
  putBookmark,
  putPrayers
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/profile', getProfile);
router.post('/activity', postActivity);
router.get('/prayers', getPrayers);
router.put('/prayers/:date', putPrayers);
router.get('/bookmarks', getBookmarks);
router.put('/bookmarks/:surah/:ayah', putBookmark);
router.delete('/bookmarks/:surah/:ayah', deleteBookmark);

export default router;
