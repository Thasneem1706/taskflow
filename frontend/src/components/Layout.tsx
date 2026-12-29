import { Check, LayoutDashboard, ListTodo, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const NAV = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', Icon: ListTodo },
  { to: '/team', label: 'Team Members', Icon: Users },
];

export function Layout() {
  return (
    <div className="min-h-dvh md:flex">
      <aside className="border-b border-line bg-surface md:sticky md:top-0 md:h-dvh md:w-56 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center gap-2.5 px-4 pt-4 md:px-5 md:pt-6">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
            <Check aria-hidden className="size-5" strokeWidth={3} />
          </span>
          <span className="text-lg font-bold tracking-tight">TaskFlow</span>
        </div>
        <nav aria-label="Main" className="flex gap-1 px-3 py-3 md:mt-4 md:flex-col">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg px-1.5 text-sm whitespace-nowrap font-medium transition-colors md:flex-none md:justify-start md:gap-3 md:px-3 ${
                  isActive ? 'bg-brand-soft text-brand-dark' : 'text-muted hover:bg-hover hover:text-ink'
                }`
              }
            >
              <Icon aria-hidden className="size-4.5 shrink-0 max-sm:hidden" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
