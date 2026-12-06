import { suggestRecipesFromIngredients } from '../services/groq.service.js';

export async function suggestRecipesController(req, res, next) {
  try {
    const { data, isMock } = await suggestRecipesFromIngredients(req.validatedRecipeQuery);

    if (isMock) {
      res.setHeader('X-SnapBite-Mode', 'mock');
    }

    return res.status(200).json(data);
  } catch (error) {
    return next(error);
  }
}
