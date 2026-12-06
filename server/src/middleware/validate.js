const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function validateFoodRequest(req, _res, next) {
  const { image } = req.body ?? {};

  if (typeof image !== 'string' || !image.trim()) {
    return next(new AppError('Please provide a food image to analyze.', 400, 'MISSING_IMAGE'));
  }

  let mimeType = 'image/jpeg';
  let base64Payload = image.trim();

  if (base64Payload.startsWith('data:')) {
    const match = base64Payload.match(/^data:([^;]+);base64,(.+)$/s);
    if (!match) {
      return next(new AppError('Invalid image data format.', 400, 'INVALID_IMAGE_FORMAT'));
    }
    mimeType = match[1].toLowerCase();
    base64Payload = match[2];

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return next(
        new AppError(
          'Unsupported image type. Please use JPEG, PNG, WebP, or GIF.',
          400,
          'UNSUPPORTED_MIME'
        )
      );
    }
  }

  const cleanedBase64 = base64Payload.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanedBase64)) {
    return next(new AppError('Invalid base64 image payload.', 400, 'INVALID_BASE64'));
  }

  const padding = cleanedBase64.endsWith('==') ? 2 : cleanedBase64.endsWith('=') ? 1 : 0;
  const byteLength = Math.floor((cleanedBase64.length * 3) / 4) - padding;

  if (byteLength <= 0) {
    return next(new AppError('Image payload is empty.', 400, 'EMPTY_IMAGE'));
  }

  if (byteLength > MAX_IMAGE_BYTES) {
    return next(
      new AppError('Image exceeds the 5MB upload limit. Please use a smaller image.', 413, 'IMAGE_TOO_LARGE')
    );
  }

  req.validatedImage = {
    dataUrl: `data:${mimeType};base64,${cleanedBase64}`,
    byteLength,
  };

  return next();
}

export function validateRecipeRequest(req, _res, next) {
  const { ingredients, filters } = req.body ?? {};

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return next(new AppError('Please add at least one ingredient.', 400, 'MISSING_INGREDIENTS'));
  }

  const cleanedIngredients = [];
  const seen = new Set();

  for (const item of ingredients) {
    if (typeof item !== 'string') continue;
    const normalized = item.trim().slice(0, 60);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleanedIngredients.push(normalized);
    }
  }

  if (cleanedIngredients.length === 0) {
    return next(new AppError('Please provide at least one valid ingredient.', 400, 'INVALID_INGREDIENTS'));
  }

  if (cleanedIngredients.length > 30) {
    return next(new AppError('Please enter up to 30 ingredients at a time.', 400, 'TOO_MANY_INGREDIENTS'));
  }

  const safeFilters = {
    diet: ['any', 'veg', 'non-veg'].includes(filters?.diet) ? filters.diet : 'any',
    maxTime: typeof filters?.maxTime === 'string' ? filters.maxTime.trim().slice(0, 30) : 'any',
    cuisine: typeof filters?.cuisine === 'string' ? filters.cuisine.trim().slice(0, 40) : 'any',
  };

  req.validatedRecipeQuery = {
    ingredients: cleanedIngredients,
    filters: safeFilters,
  };

  return next();
}
