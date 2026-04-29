import { Router } from 'express';
import { PostController } from '../controllers/post.controller';
import { asyncHandler } from '../middlewares/asyncHandler';
import { requireAuth } from '../middlewares/requireAuth';
import { optionalAuth } from '../middlewares/optionalAuth';

const router = Router();

router.get('/dates', asyncHandler(PostController.listDates));
router.get('/tags',  asyncHandler(PostController.listTags));
router.get('/',      optionalAuth, asyncHandler(PostController.list));
router.get('/:slug', optionalAuth, asyncHandler(PostController.getBySlug));
router.post('/',     requireAuth,  asyncHandler(PostController.create));
router.put('/:id',   requireAuth,  asyncHandler(PostController.update));
router.delete('/:id',requireAuth,  asyncHandler(PostController.remove));

export const postRouter = router;
