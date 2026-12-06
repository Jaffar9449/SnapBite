import { useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { suggestRecipes } from '../services/api';
import { useToast } from '../components/Toast';
import { CookSkeleton } from '../components/SkeletonCard';
import RecipeCard from '../components/RecipeCard';

const QUICK_INGREDIENTS = [
  'onion',
  'tomato',
  'rice',
  'egg',
  'potato',
  'paneer',
  'garlic',
  'chicken',
  'spinach',
  'bread',
  'pasta',
  'lentils',
];

const DIET_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'veg', label: 'Veg' },
  { value: 'non-veg', label: 'Non-Veg' },
];

const TIME_OPTIONS = [
  { value: 'any', label: 'Any time' },
  { value: '15 mins', label: 'Under 15 mins' },
  { value: '30 mins', label: 'Under 30 mins' },
  { value: '45 mins', label: 'Under 45 mins' },
];

const CUISINE_OPTIONS = [
  { value: 'any', label: 'Any cuisine' },
  { value: 'Indian', label: 'Indian' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Asian', label: 'Asian' },
  { value: 'Mexican', label: 'Mexican' },
  { value: 'Mediterranean', label: 'Mediterranean' },
];

export default function Cook() {
  const { showToast } = useToast();
  const resultsRef = useRef(null);

  const [inputValue, setInputValue] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [filters, setFilters] = useState({
    diet: 'any',
    maxTime: 'any',
    cuisine: 'any',
  });
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    if (!loading && recipes.length > 0 && resultsRef.current) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const frame = requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [loading, recipes]);

  const addIngredient = (rawValue) => {
    const cleaned = rawValue.trim().replace(/,+$/, '');
    if (!cleaned) return;

    const alreadyAdded = ingredients.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (alreadyAdded) {
      setInputValue('');
      return;
    }

    if (ingredients.length >= 30) {
      showToast('You can add up to 30 ingredients at a time.', 'error');
      return;
    }

    setIngredients((prev) => [...prev, cleaned]);
    setInputValue('');
  };

  const removeIngredient = (target) => {
    setIngredients((prev) => prev.filter((item) => item !== target));
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addIngredient(inputValue);
    } else if (event.key === 'Backspace' && !inputValue && ingredients.length > 0) {
      setIngredients((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    let activeIngredients = ingredients;
    const pending = inputValue.trim().replace(/,+$/, '');
    if (pending && !ingredients.some((i) => i.toLowerCase() === pending.toLowerCase())) {
      activeIngredients = [...ingredients, pending];
      setIngredients(activeIngredients);
      setInputValue('');
    }

    if (activeIngredients.length === 0) {
      showToast('Add at least one ingredient to get recipe ideas.', 'error');
      return;
    }

    setLoading(true);
    setRecipes([]);

    try {
      const response = await suggestRecipes({
        ingredients: activeIngredients,
        filters,
      });
      setRecipes(Array.isArray(response.data) ? response.data : []);
      setIsMock(response.isMock);
    } catch (error) {
      showToast(error.message || 'Could not generate recipes right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = () => {
    setInputValue('');
    setIngredients([]);
    setFilters({ diet: 'any', maxTime: 'any', cuisine: 'any' });
    setRecipes([]);
    setIsMock(false);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Cook With What I Have
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Type your available ingredients, press Enter, and get tailored meal ideas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-5 sm:p-6 space-y-5 animate-scale-in"
      >
        {/* Tag-chip input */}
        <div className="space-y-2.5">
          <label htmlFor="ingredient-input" className="block text-sm font-semibold text-slate-800">
            Your ingredients
          </label>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-accent focus-within:bg-white focus-within:ring-2 focus-within:ring-accent/20 transition-all duration-150">
            {ingredients.map((item) => (
              <span
                key={item}
                className="animate-chip-in inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-accent-soft border border-accent-border text-emerald-800 text-xs sm:text-sm font-medium"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeIngredient(item)}
                  aria-label={`Remove ${item}`}
                  className="p-0.5 rounded-full hover:bg-emerald-200/60 active:scale-90 text-emerald-700 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            <div className="flex items-center gap-2 flex-1 min-w-[160px]">
              <input
                id="ingredient-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  ingredients.length === 0
                    ? 'e.g. onion, tomato, rice (press Enter)'
                    : 'Add another ingredient...'
                }
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1"
              />
              {inputValue.trim() && (
                <button
                  type="button"
                  onClick={() => addIngredient(inputValue)}
                  aria-label="Add ingredient"
                  className="animate-chip-in inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-medium shrink-0 active:scale-95 transition-transform"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              )}
            </div>
          </div>

          {/* Quick-add suggestions */}
          <div className="pt-1">
            <p className="text-xs font-medium text-slate-400 mb-2">Quick add</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_INGREDIENTS.map((suggestion) => {
                const isSelected = ingredients.some(
                  (i) => i.toLowerCase() === suggestion.toLowerCase()
                );
                return (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isSelected}
                    onClick={() => addIngredient(suggestion)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all duration-150 ${
                      isSelected
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-accent hover:text-emerald-700 hover:bg-accent-soft/60 active:scale-95'
                    }`}
                  >
                    + {suggestion}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Optional Filters */}
        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-500">Diet</span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100">
              {DIET_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, diet: option.value }))}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-all duration-150 active:scale-95 ${
                    filters.diet === option.value
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="time-filter" className="block text-xs font-semibold text-slate-500">
              Cooking Time
            </label>
            <select
              id="time-filter"
              value={filters.maxTime}
              onChange={(e) => setFilters((f) => ({ ...f, maxTime: e.target.value }))}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 focus:outline-none focus:border-accent transition-colors"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cuisine-filter" className="block text-xs font-semibold text-slate-500">
              Cuisine
            </label>
            <select
              id="cuisine-filter"
              value={filters.cuisine}
              onChange={(e) => setFilters((f) => ({ ...f, cuisine: e.target.value }))}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 focus:outline-none focus:border-accent transition-colors"
            >
              {CUISINE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          {ingredients.length > 0 || recipes.length > 0 ? (
            <button
              type="button"
              onClick={handleStartOver}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-[0.97] transition-all duration-150"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start over</span>
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              Add at least 1 ingredient to begin
            </span>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover active:scale-[0.97] text-white font-semibold text-sm transition-all duration-150 shadow-sm disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Finding recipes...' : 'Suggest Recipes'}</span>
          </button>
        </div>
      </form>

      {loading && <CookSkeleton />}

      {recipes.length > 0 && !loading && (
        <section
          ref={resultsRef}
          aria-label="Suggested recipes"
          className="space-y-4 scroll-mt-20"
        >
          <div className="flex items-center justify-between animate-fade-up">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Recipe Ideas ({recipes.length})
              </h2>
              {isMock && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                  Demo fallback
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Click a recipe to view steps
            </p>
          </div>

          <div className="space-y-3">
            {recipes.map((recipe, idx) => (
              <RecipeCard key={`${recipe.name}-${idx}`} recipe={recipe} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
