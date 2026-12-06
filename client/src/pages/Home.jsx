import { Link } from 'react-router-dom';
import { ArrowRight, Camera, ChefHat } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-3 pt-2 md:pt-4 animate-fade-up">
        <p className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent-soft text-emerald-700 border border-accent-border">
          Instant · Private · Zero Sign-up
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
          Eat smarter in seconds.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
          Analyze any meal photo for calories and macros, or turn ingredients in your kitchen into quick recipes.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <Link
          to="/snap"
          style={{ animationDelay: '70ms' }}
          className="animate-fade-up group bg-white rounded-2xl border border-slate-200/90 shadow-soft p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:shadow-card active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 will-change-transform"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
              <Camera className="w-6 h-6 stroke-[1.9]" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-slate-900">Snap &amp; Know</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Take a photo or upload a meal to see estimated calories, macro breakdown, and a quick nutrition tip.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:text-accent-hover">
            <span>Scan a meal</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
          </div>
        </Link>

        <Link
          to="/cook"
          style={{ animationDelay: '140ms' }}
          className="animate-fade-up group bg-white rounded-2xl border border-slate-200/90 shadow-soft p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:shadow-card active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 will-change-transform"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
              <ChefHat className="w-6 h-6 stroke-[1.9]" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-slate-900">Cook With What I Have</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Add the ingredients on hand, set optional preferences, and get 4–5 step-by-step recipe ideas.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:text-accent-hover">
            <span>Find recipes</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
          </div>
        </Link>
      </section>
    </div>
  );
}
