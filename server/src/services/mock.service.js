const MOCK_FOOD_ANALYSES = [
  {
    dishName: 'Grilled Chicken Quinoa Bowl',
    servingSize: '1 bowl (380g)',
    calories: 520,
    protein_g: 42,
    carbs_g: 48,
    fat_g: 16,
    fiber_g: 8,
    sugar_g: 5,
    healthScore: 9,
    tip: 'Well-balanced macros with lean protein and high fiber; dressing on the side keeps added sodium and fats low.',
  },
  {
    dishName: 'Avocado Toast with Poached Egg',
    servingSize: '2 slices (240g)',
    calories: 410,
    protein_g: 16,
    carbs_g: 34,
    fat_g: 24,
    fiber_g: 9,
    sugar_g: 3,
    healthScore: 8,
    tip: 'Rich in heart-healthy monounsaturated fats and fiber; pairing with a side of greens boosts micronutrients.',
  },
  {
    dishName: 'Paneer Tikka with Mint Chutney',
    servingSize: '1 plate (290g)',
    calories: 465,
    protein_g: 26,
    carbs_g: 18,
    fat_g: 31,
    fiber_g: 4,
    sugar_g: 6,
    healthScore: 7,
    tip: 'Great vegetarian protein source; enjoy with cucumber salad to add extra volume and fiber.',
  },
];

const MOCK_RECIPE_TEMPLATES = [
  {
    name: 'Spiced Masala Scramble Bowl',
    time: '15 mins',
    difficulty: 'Easy',
    diet: 'non-veg',
    cuisine: 'Indian',
    baseIngredients: ['egg', 'onion', 'tomato', 'garlic', 'oil', 'turmeric', 'salt'],
    steps: [
      'Finely chop the available aromatics and vegetables into uniform pieces.',
      'Heat 1 tablespoon of oil in a skillet over medium heat and sauté onions until translucent.',
      'Add chopped tomatoes and spices, cooking 3 minutes until soft and fragrant.',
      'Whisk the eggs with a pinch of salt, pour into the pan, and fold gently until just set.',
      'Serve hot straight from the skillet with toast or steamed rice.',
    ],
    approxCalories: 340,
    nutrition: { calories: 340, protein_g: 21, carbs_g: 16, fat_g: 21, fiber_g: 3, sugar_g: 5 },
  },
  {
    name: 'Golden Paneer & Tomato Skillet',
    time: '20 mins',
    difficulty: 'Easy',
    diet: 'veg',
    cuisine: 'Indian',
    baseIngredients: ['paneer', 'onion', 'tomato', 'garlic', 'cumin', 'chili powder'],
    steps: [
      'Cube the paneer and dice the onions and tomatoes evenly.',
      'Sauté cumin and aromatics in a warm pan for 1 minute until fragrant.',
      'Add onions and cook until golden, then stir in tomatoes until softened into a thick base.',
      'Fold in paneer cubes with a splash of water and simmer for 5 minutes to absorb flavors.',
      'Finish with fresh herbs or black pepper and serve warm.',
    ],
    approxCalories: 420,
    nutrition: { calories: 420, protein_g: 24, carbs_g: 14, fat_g: 29, fiber_g: 3, sugar_g: 6 },
  },
  {
    name: 'Crispy Garlic Potato & Herb Toss',
    time: '25 mins',
    difficulty: 'Easy',
    diet: 'veg',
    cuisine: 'Mediterranean',
    baseIngredients: ['potato', 'garlic', 'onion', 'olive oil', 'black pepper', 'salt'],
    steps: [
      'Dice potatoes into bite-sized cubes and pat dry for crispier browning.',
      'Heat oil in a wide pan over medium-high heat and sear potatoes undisturbed for 5 minutes.',
      'Toss periodically until golden and fork-tender, about 12–15 minutes total.',
      'Lower heat, add minced garlic and sliced onions, and sauté 3 minutes until aromatic.',
      'Season generously with salt and black pepper before serving.',
    ],
    approxCalories: 310,
    nutrition: { calories: 310, protein_g: 6, carbs_g: 46, fat_g: 12, fiber_g: 6, sugar_g: 3 },
  },
  {
    name: '15-Minute Veg Fried Rice',
    time: '15 mins',
    difficulty: 'Easy',
    diet: 'veg',
    cuisine: 'Asian',
    baseIngredients: ['rice', 'onion', 'garlic', 'carrot', 'soy sauce', 'sesame oil'],
    steps: [
      'Fluff cooked rice with a fork so the grains separate easily.',
      'Heat a wok or wide skillet over high heat and stir-fry aromatics for 30 seconds.',
      'Toss in diced vegetables and stir-fry for 2–3 minutes until crisp-tender.',
      'Add the rice and soy sauce, tossing briskly for 3 minutes until lightly toasted.',
      'Drizzle with sesame oil or cracked pepper and serve immediately.',
    ],
    approxCalories: 390,
    nutrition: { calories: 390, protein_g: 9, carbs_g: 64, fat_g: 10, fiber_g: 4, sugar_g: 4 },
  },
  {
    name: 'Rustic Tomato & Garlic Pasta',
    time: '20 mins',
    difficulty: 'Easy',
    diet: 'veg',
    cuisine: 'Italian',
    baseIngredients: ['pasta', 'tomato', 'garlic', 'onion', 'olive oil', 'basil'],
    steps: [
      'Boil pasta in salted water until al dente, reserving 1/3 cup of pasta water.',
      'Sauté sliced garlic and onion in olive oil over medium-low heat until fragrant.',
      'Add chopped tomatoes and simmer 6–8 minutes until saucy and jammy.',
      'Toss the drained pasta into the sauce with a splash of reserved pasta water.',
      'Season to taste and serve warm.',
    ],
    approxCalories: 440,
    nutrition: { calories: 440, protein_g: 14, carbs_g: 68, fat_g: 12, fiber_g: 6, sugar_g: 7 },
  },
  {
    name: 'Quick Herb & Chicken Rice Skillet',
    time: '30 mins',
    difficulty: 'Medium',
    diet: 'non-veg',
    cuisine: 'Mediterranean',
    baseIngredients: ['chicken', 'rice', 'onion', 'garlic', 'tomato', 'paprika'],
    steps: [
      'Season bite-sized chicken pieces with salt, pepper, and paprika.',
      'Sear chicken in a deep skillet for 4–5 minutes until browned, then transfer to a plate.',
      'Sauté onion and garlic in the same pan, then stir in rice and diced tomato.',
      'Add water or broth (2:1 ratio to rice), return chicken to the pan, and cover.',
      'Simmer on low for 15 minutes until rice is tender, then fluff and serve.',
    ],
    approxCalories: 510,
    nutrition: { calories: 510, protein_g: 38, carbs_g: 52, fat_g: 15, fiber_g: 3, sugar_g: 4 },
  },
];

export function getMockFoodAnalysis(seedString = '') {
  const index = seedString.length % MOCK_FOOD_ANALYSES.length;
  return { ...MOCK_FOOD_ANALYSES[index] };
}

export function getMockRecipes(userIngredients = [], filters = {}) {
  const normalizedUser = userIngredients.map((i) => i.trim().toLowerCase());

  let candidates = MOCK_RECIPE_TEMPLATES.filter((recipe) => {
    if (filters.diet === 'veg' && recipe.diet !== 'veg') return false;
    if (filters.diet === 'non-veg' && recipe.diet !== 'non-veg') return false;
    return true;
  });

  if (candidates.length < 4) {
    candidates = MOCK_RECIPE_TEMPLATES;
  }

  // Prioritize recipes matching the most user ingredients and optional cuisine/time
  const scored = candidates.map((template) => {
    const templateLower = template.baseIngredients.map((i) => i.toLowerCase());
    const matched = userIngredients.filter((u) =>
      templateLower.some((t) => t.includes(u.toLowerCase()) || u.toLowerCase().includes(t))
    );

    const missing = template.baseIngredients.filter(
      (base) => !normalizedUser.some((u) => base.includes(u) || u.includes(base))
    );

    let score = matched.length * 3;
    if (
      filters.cuisine &&
      filters.cuisine !== 'any' &&
      template.cuisine.toLowerCase() === filters.cuisine.toLowerCase()
    ) {
      score += 5;
    }

    const usedList = matched.length > 0 ? matched : userIngredients.slice(0, 3);
    const missingList = missing.slice(0, 4);

    return {
      score,
      recipe: {
        name: template.name,
        time: template.time,
        difficulty: template.difficulty,
        ingredientsUsed: usedList,
        missingIngredients: missingList,
        steps: template.steps,
        approxCalories: template.approxCalories,
        nutrition: { ...template.nutrition },
      },
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5).map((item) => item.recipe);
}
