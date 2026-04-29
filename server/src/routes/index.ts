import { Router } from 'express';
import { postRouter } from './post.routes';
import { categoryRouter } from './category.routes';
import { commentRouter } from './comment.routes';
import { statsRouter } from './stats.routes';
import { authRouter } from './auth.routes';
import { asyncHandler } from '../middlewares/asyncHandler';
import { PostController } from '../controllers/post.controller';

const router = Router();

router.use('/auth', authRouter);
router.use('/posts', postRouter);
router.use('/categories', categoryRouter);
router.use('/comments', commentRouter);
router.use('/stats', statsRouter);

router.get('/tags', asyncHandler(PostController.listTags));

export const apiRouter = router;
