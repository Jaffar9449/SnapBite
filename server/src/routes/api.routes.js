import { Router } from 'express';
import { analyzeFoodController } from '../controllers/food.controller.js';
import { suggestRecipesController } from '../controllers/recipe.controller.js';
import { requireAllowedOrigin } from '../middleware/originGuard.js';
import { validateFoodRequest, validateRecipeRequest } from '../middleware/validate.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'snapbite-api' });
});

router.post('/analyze-food', requireAllowedOrigin, validateFoodRequest, analyzeFoodController);
router.post('/suggest-recipes', requireAllowedOrigin, validateRecipeRequest, suggestRecipesController);

export default router;
