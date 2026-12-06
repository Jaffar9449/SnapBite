import { useState } from 'react';
import { ChevronDown, Clock, Flame, Sparkles } from 'lucide-react';

export default function RecipeCard({ recipe, index = 0, defaultExpanded = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const nutrition = recipe.nutrition || {
    calories: recipe.approxCalories ?? 0,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 0,
    fiber_g: 0,
    sugar_g: 0,
  };

  const calories = nutrition.calories || recipe.approxCalories || 0;

  const nutritionStats = [
    { label: 'Calories', value: `${calories}`, unit: 'kcal', highlight: true },
    { label: 'Protein', value: `${nutrition.protein_g}`, unit: 'g' },
    { label: 'Carbs', value: `${nutrition.carbs_g}`, unit: 'g' },
    { label: 'Fat', value: `${nutrition.fat_g}`, unit: 'g' },
    { label: 'Fiber', value: `${nutrition.fiber_g}`, unit: 'g' },
    { label: 'Sugar', value: `${nutrition.sugar_g}`, unit: 'g' },
  ];

  const difficultyTone =
    recipe.difficulty === 'Easy'
      ? 'bg-accent-soft text-emerald-700 border-accent-border'
      : 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
      className="bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden transition-colors duration-200 hover:border-slate-300 animate-fade-up"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full text-left p-5 flex items-start justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:bg-slate-50/70 transition-colors"
      >
        <div className="space-y-2.5 min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
            {recipe.name}
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {recipe.time}
            </span>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full border ${difficultyTone}`}>
              {recipe.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tabular-nums">
              <Flame className="w-3.5 h-3.5 text-accent" />
              ~{calories} kcal
            </span>
            {nutrition.protein_g > 0 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-accent-soft text-emerald-800 border border-accent-border tabular-nums">
                {nutrition.protein_g}g protein
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-0.5">
            <span>
              <strong className="text-emerald-700 font-semibold">
                {recipe.ingredientsUsed.length}
              </strong>{' '}
              matched
            </span>
            {recipe.missingIngredients.length > 0 ? (
              <span>
                <strong className="text-slate-700 font-semibold">
                  {recipe.missingIngredients.length}
                </strong>{' '}
                extra needed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <Sparkles className="w-3 h-3" />
                Ready with what you have
              </span>
            )}
          </div>
        </div>

        <span
          className={`mt-1 w-8 h-8 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-500 shrink-0 transition-transform duration-200 will-change-transform ${
            expanded ? 'rotate-180 bg-accent-soft text-accent border-accent-border' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {/* Smooth hardware-friendly CSS grid accordion */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-5">
            {/* Estimated Nutrition Breakdown */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Nutrition per serving
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {nutritionStats.map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-xl px-2.5 py-2 border text-center ${
                      stat.highlight
                        ? 'bg-accent-soft/70 border-accent-border'
                        : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-slate-500">{stat.label}</p>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                      {stat.value}
                      <span className="text-[11px] font-normal text-slate-400 ml-0.5">
                        {stat.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Ingredients Used
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {recipe.ingredientsUsed.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-accent-soft text-emerald-800 border border-accent-border"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Extra Needed
                </p>
                {recipe.missingIngredients.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {recipe.missingIngredients.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">None — you have everything needed.</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Steps
              </p>
              <ol className="space-y-2.5">
                {recipe.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="w-6 h-6 rounded-full bg-accent-soft text-emerald-700 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
