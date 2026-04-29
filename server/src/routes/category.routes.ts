import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { asyncHandler } from '../middlewares/asyncHandler';
import { requireAuth } from '../middlewares/requireAuth';

const router = Router();

router.get('/',       asyncHandler(CategoryController.list));
router.get('/:id',    asyncHandler(CategoryController.getById));
router.post('/',      requireAuth, asyncHandler(CategoryController.create));
router.put('/:id',    requireAuth, asyncHandler(CategoryController.update));
router.delete('/:id', requireAuth, asyncHandler(CategoryController.remove));

export const categoryRouter = router;
