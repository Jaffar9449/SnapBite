import Groq from 'groq-sdk';
import { AppError } from '../middleware/validate.js';
import { getMockFoodAnalysis, getMockRecipes } from './mock.service.js';

const VISION_MODEL = 'qwen/qwen3.8-27b';
const TEXT_MODEL = 'openai/gpt-oss-120b';

const RECIPES_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['recipes'],
  properties: {
    recipes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'name',
          'time',
          'difficulty',
          'ingredientsUsed',
          'missingIngredients',
          'steps',
          'approxCalories',
          'nutrition',
        ],
        properties: {
          name: { type: 'string' },
          time: { type: 'string' },
          difficulty: { type: 'string', enum: ['Easy', 'Medium', 'Hard'] },
          ingredientsUsed: { type: 'array', items: { type: 'string' } },
          missingIngredients: { type: 'array', items: { type: 'string' } },
          steps: { type: 'array', items: { type: 'string' } },
          approxCalories: { type: 'number' },
          nutrition: {
            type: 'object',
            additionalProperties: false,
            required: ['calories', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g', 'sugar_g'],
            properties: {
              calories: { type: 'number' },
              protein_g: { type: 'number' },
              carbs_g: { type: 'number' },
              fat_g: { type: 'number' },
              fiber_g: { type: 'number' },
              sugar_g: { type: 'number' },
            },
          },
        },
      },
    },
  },
};

function hasConfiguredGroqKey() {
  const key = process.env.GROQ_API_KEY?.trim();
  return Boolean(key && key !== 'your_groq_api_key_here');
}

function getGroqClient() {
  return new Groq({ apiKey: process.env.GROQ_API_KEY.trim(), timeout: 25000 });
}

function toNonNegativeNumber(value, decimals = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function sanitizeFoodPayload(parsed) {
  const healthRaw = Number(parsed?.healthScore);
  const healthScore = Number.isFinite(healthRaw)
    ? Math.min(10, Math.max(0, Math.round(healthRaw * 10) / 10))
    : 5;

  return {
    dishName: typeof parsed?.dishName === 'string' && parsed.dishName.trim()
      ? parsed.dishName.trim().slice(0, 120)
      : 'Mixed Meal',
    servingSize: typeof parsed?.servingSize === 'string' && parsed.servingSize.trim()
      ? parsed.servingSize.trim().slice(0, 80)
      : '1 serving',
    calories: toNonNegativeNumber(parsed?.calories, 0),
    protein_g: toNonNegativeNumber(parsed?.protein_g, 1),
    carbs_g: toNonNegativeNumber(parsed?.carbs_g, 1),
    fat_g: toNonNegativeNumber(parsed?.fat_g, 1),
    fiber_g: toNonNegativeNumber(parsed?.fiber_g, 1),
    sugar_g: toNonNegativeNumber(parsed?.sugar_g, 1),
    healthScore,
    tip: typeof parsed?.tip === 'string' && parsed.tip.trim()
      ? parsed.tip.trim().slice(0, 260)
      : 'Pair with water and colorful vegetables for a balanced meal.',
  };
}

function sanitizeRecipesPayload(recipes) {
  if (!Array.isArray(recipes)) return [];

  return recipes
    .filter((item) => item && typeof item === 'object' && typeof item.name === 'string' && item.name.trim())
    .slice(0, 5)
    .map((item) => {
      const rawNutrition = item.nutrition && typeof item.nutrition === 'object' ? item.nutrition : {};
      const approxCalories =
        toNonNegativeNumber(item.approxCalories, 0) || toNonNegativeNumber(rawNutrition.calories, 0);
      const calories = toNonNegativeNumber(rawNutrition.calories, 0) || approxCalories;

      return {
        name: item.name.trim().slice(0, 100),
        time: typeof item.time === 'string' && item.time.trim() ? item.time.trim().slice(0, 30) : '25 mins',
        difficulty: ['Easy', 'Medium', 'Hard'].includes(item.difficulty) ? item.difficulty : 'Easy',
        ingredientsUsed: Array.isArray(item.ingredientsUsed)
          ? item.ingredientsUsed.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim())
          : [],
        missingIngredients: Array.isArray(item.missingIngredients)
          ? item.missingIngredients.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim())
          : [],
        steps: Array.isArray(item.steps)
          ? item.steps.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim())
          : [],
        approxCalories: approxCalories || calories,
        nutrition: {
          calories,
          protein_g: toNonNegativeNumber(rawNutrition.protein_g, 1),
          carbs_g: toNonNegativeNumber(rawNutrition.carbs_g, 1),
          fat_g: toNonNegativeNumber(rawNutrition.fat_g, 1),
          fiber_g: toNonNegativeNumber(rawNutrition.fiber_g, 1),
          sugar_g: toNonNegativeNumber(rawNutrition.sugar_g, 1),
        },
      };
    })
    .filter((recipe) => recipe.steps.length > 0);
}

export async function analyzeFoodImage(imageDataUrl) {
  if (!hasConfiguredGroqKey()) {
    return { data: getMockFoodAnalysis(imageDataUrl), isMock: true };
  }

  try {
    const client = getGroqClient();

    const completion = await client.chat.completions.create({
      model: VISION_MODEL,
      temperature: 0.2,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a precise nutritionist AI. Always reply with a valid JSON object matching the requested schema.',
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Inspect this image carefully.
If the image does NOT show food or a beverage, respond ONLY with JSON:
{ "isFood": false, "dishName": "", "servingSize": "", "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0, "fiber_g": 0, "sugar_g": 0, "healthScore": 0, "tip": "" }

If the image shows food or a beverage, estimate its nutritional profile for the visible portion and respond ONLY with JSON matching this exact schema:
{
  "isFood": true,
  "dishName": "Concise dish name",
  "servingSize": "e.g. 1 bowl (320g)",
  "calories": 0,
  "protein_g": 0,
  "carbs_g": 0,
  "fat_g": 0,
  "fiber_g": 0,
  "sugar_g": 0,
  "healthScore": 0,
  "tip": "One concise, helpful nutrition tip (max 25 words)"
}
Rules: healthScore must be an integer or 1-decimal number from 0 to 10. All macro values must be numbers >= 0.`,
            },
            {
              type: 'image_url',
              image_url: { url: imageDataUrl },
            },
          ],
        },
      ],
    });

    const rawContent = completion.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error('Empty response from Groq vision model');
    }

    const parsed = JSON.parse(rawContent);

    if (parsed.isFood === false) {
      throw new AppError("This doesn't look like food, try again", 422, 'NOT_FOOD');
    }

    return { data: sanitizeFoodPayload(parsed), isMock: false };
  } catch (error) {
    if (error instanceof AppError && error.code === 'NOT_FOOD') {
      throw error;
    }

    console.warn('[SnapBite] Groq vision unavailable, serving mock fallback:', error?.message || error);
    return { data: getMockFoodAnalysis(imageDataUrl), isMock: true };
  }
}

export async function suggestRecipesFromIngredients({ ingredients, filters }) {
  if (!hasConfiguredGroqKey()) {
    return { data: getMockRecipes(ingredients, filters), isMock: true };
  }

  try {
    const client = getGroqClient();

    const filterLines = [
      filters.diet && filters.diet !== 'any' ? `Dietary preference: ${filters.diet}` : null,
      filters.maxTime && filters.maxTime !== 'any' ? `Maximum cooking time: ${filters.maxTime}` : null,
      filters.cuisine && filters.cuisine !== 'any' ? `Preferred cuisine: ${filters.cuisine}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const completion = await client.chat.completions.create({
      model: TEXT_MODEL,
      temperature: 0.4,
      max_tokens: 3500,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'recipes_response',
          strict: true,
          schema: RECIPES_JSON_SCHEMA,
        },
      },
      messages: [
        {
          role: 'system',
          content:
            'You are a practical home-cooking chef. Always reply with a strict JSON object containing a "recipes" array.',
        },
        {
          role: 'user',
          content: `Create 4 to 5 realistic, delicious recipes using these available ingredients:
${ingredients.join(', ')}
${filterLines ? `\nConstraints:\n${filterLines}` : ''}

Respond ONLY with a JSON object in this exact shape:
{
  "recipes": [
    {
      "name": "Recipe title",
      "time": "20 mins",
      "difficulty": "Easy",
      "ingredientsUsed": ["ingredients from user's list"],
      "missingIngredients": ["extra pantry/fresh items needed"],
      "steps": ["Step 1...", "Step 2...", "Step 3..."],
      "approxCalories": 420,
      "nutrition": {
        "calories": 420,
        "protein_g": 22,
        "carbs_g": 38,
        "fat_g": 18,
        "fiber_g": 6,
        "sugar_g": 4
      }
    }
  ]
}
Rules:
- Return 4 or 5 recipes.
- difficulty must be "Easy", "Medium", or "Hard".
- Keep steps clear, actionable, and concise (4 to 6 steps per recipe).
- approxCalories and nutrition values must be accurate per-serving estimates (>= 0).`,
        },
      ],
    });

    const rawContent = completion.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error('Empty response from Groq text model');
    }

    const parsed = JSON.parse(rawContent);
    const cleaned = sanitizeRecipesPayload(parsed?.recipes);

    if (cleaned.length === 0) {
      throw new Error('No valid recipes returned by Groq');
    }

    return { data: cleaned, isMock: false };
  } catch (error) {
    console.warn('[SnapBite] Groq recipe API unavailable, serving mock fallback:', error?.message || error);
    return { data: getMockRecipes(ingredients, filters), isMock: true };
  }
}
