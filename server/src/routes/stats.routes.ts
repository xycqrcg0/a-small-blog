import { Router } from 'express';
import { StatsController } from '../controllers/stats.controller';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();

router.get('/summary', asyncHandler(StatsController.summary));
router.get('/daily', asyncHandler(StatsController.daily));
router.get('/by-path', asyncHandler(StatsController.byPath));
router.get('/recent', asyncHandler(StatsController.recent));

export const statsRouter = router;
