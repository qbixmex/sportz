import { Router } from 'express';
import { MatchesController } from '../controllers/matches.controller.js';

const router = Router();

router.get('/', MatchesController.list);
router.post('/', MatchesController.create);

export default router;
