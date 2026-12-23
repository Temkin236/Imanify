import { Router } from 'express';
import {
  deleteBookmark,
  getBookmarks,
  getPrayers,
  getExport,
  getProfile,
  getState,
  postActivity,
  putBookmark,
  putPrayers,
  putState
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
router.get('/state', getState);
router.put('/state', putState);
router.get('/export', getExport);

export default router;
