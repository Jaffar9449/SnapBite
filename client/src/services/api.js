const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function parseApiResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      (response.status === 413
        ? 'Image exceeds the 5MB limit.'
        : 'Unable to reach SnapBite AI right now. Please try again.');
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.code;
    throw error;
  }

  return {
    data: payload,
    isMock: response.headers.get('X-SnapBite-Mode') === 'mock',
  };
}

export async function analyzeFood(imageDataUrl) {
  const response = await fetch(`${API_BASE}/api/analyze-food`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageDataUrl }),
  });

  return parseApiResponse(response);
}

export async function suggestRecipes({ ingredients, filters }) {
  const response = await fetch(`${API_BASE}/api/suggest-recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients, filters }),
  });

  return parseApiResponse(response);
}
