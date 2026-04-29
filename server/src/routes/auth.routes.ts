import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { asyncHandler } from '../middlewares/asyncHandler';
import { requireAuth } from '../middlewares/requireAuth';

const router = Router();

router.post('/login', asyncHandler(AuthController.login));
router.get('/me', requireAuth, asyncHandler(AuthController.me));

export const authRouter = router;
