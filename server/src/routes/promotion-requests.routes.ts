import { Router } from 'express';
import {
  submitPromotionRequest,
  getMyPromotionRequests,
  getPromotionRequests,
  reviewPromotionRequest,
} from '../controllers/promotion-requests.controller.js';
import {
  authenticate,
  authorize,
} from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

// Staff: submit requests and view their own history.
router.post('/', authorize('STAFF'), submitPromotionRequest);
router.get('/mine', authorize('ADMIN', 'STAFF'), getMyPromotionRequests);

// Admin: view and review all promotion requests.
router.get('/', authorize('ADMIN'), getPromotionRequests);
router.patch('/:id/review', authorize('ADMIN'), reviewPromotionRequest);

export default router;