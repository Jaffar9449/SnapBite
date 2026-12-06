import { NavLink, Link, useLocation } from 'react-router-dom';
import { Camera, ChefHat, Home, Leaf } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/snap', label: 'Snap & Know', mobileLabel: 'Snap', icon: Camera },
  { to: '/cook', label: 'Cook With What I Have', mobileLabel: 'Cook', icon: ChefHat },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-900">
      {/* Desktop top navbar (solid crisp white for smooth 60fps scrolling on all hardware) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group active:scale-95 transition-transform duration-150">
            <span className="w-8 h-8 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent transition-transform duration-200 group-hover:scale-105">
              <Leaf className="w-4 h-4 stroke-[2.25]" />
            </span>
            <span className="font-bold tracking-tight text-lg text-slate-900">
              Snap<span className="text-accent">Bite</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.97] ${
                    isActive
                      ? 'bg-accent-soft text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content with lightweight route transition */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:py-10">
        <div key={location.pathname} className="animate-page-enter">
          {children}
        </div>
      </main>

      {/* Mobile bottom tab navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/90 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
          {NAV_ITEMS.map(({ to, label, mobileLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 active:scale-95 ${
                  isActive ? 'text-accent' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`px-3.5 py-1 rounded-full transition-transform duration-200 ${
                      isActive ? 'bg-accent-soft scale-105 -translate-y-0.5' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </span>
                  <span>{mobileLabel || label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
