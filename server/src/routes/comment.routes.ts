import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller';
import { asyncHandler } from '../middlewares/asyncHandler';
import { requireAuth } from '../middlewares/requireAuth';
import { optionalAuth } from '../middlewares/optionalAuth';

const router = Router();

router.get('/',               optionalAuth, asyncHandler(CommentController.list));
router.post('/',              asyncHandler(CommentController.create));
router.patch('/:id/approve',  requireAuth, asyncHandler(CommentController.approve));
router.delete('/:id',         requireAuth, asyncHandler(CommentController.remove));

export const commentRouter = router;
