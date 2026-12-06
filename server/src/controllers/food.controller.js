import { analyzeFoodImage } from '../services/groq.service.js';

export async function analyzeFoodController(req, res, next) {
  try {
    const { dataUrl } = req.validatedImage;
    const { data, isMock } = await analyzeFoodImage(dataUrl);

    if (isMock) {
      res.setHeader('X-SnapBite-Mode', 'mock');
    }

    return res.status(200).json(data);
  } catch (error) {
    return next(error);
  }
}
