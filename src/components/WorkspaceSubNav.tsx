import type { LucideIcon } from 'lucide-react';
import { KeyboardEvent, useRef } from 'react';

export interface WorkspaceSubNavItem<T extends string> {
  id: T;
  label: string;
  description: string;
  icon: LucideIcon;
  count?: number;
}

interface WorkspaceSubNavProps<T extends string> {
  ariaLabel: string;
  items: ReadonlyArray<WorkspaceSubNavItem<T>>;
  activeId: T;
  onChange: (id: T) => void;
}

export function WorkspaceSubNav<T extends string>({
  ariaLabel,
  items,
  activeId,
  onChange,
}: WorkspaceSubNavProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const gridClass =
    items.length === 2
      ? 'grid-cols-1 min-[360px]:grid-cols-2'
      : items.length === 3
      ? 'grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3'
      : 'grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4';

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % items.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetItem = items[nextIndex];
      if (targetItem) {
        onChange(targetItem.id);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`grid ${gridClass} gap-2.5 sm:gap-3 pt-4 border-t border-slate-900/[0.08]`}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        const active = activeId === item.id;
        const spanMobileClass =
          items.length === 3 && idx === 2
            ? 'min-[360px]:col-span-2 sm:col-span-1'
            : '';

        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            id={`subnav-tab-${item.id}`}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`group relative min-h-[56px] w-full px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl text-left flex items-center gap-2.5 sm:gap-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${spanMobileClass} ${
              active
                ? 'bg-white text-slate-950 border border-blue-500/45 shadow-[0_6px_18px_-6px_rgba(37,99,235,0.22),inset_0_1px_0_rgba(255,255,255,1)] ring-1 ring-blue-500/15'
                : 'bg-white/50 hover:bg-white/85 text-slate-700 hover:text-slate-950 border border-slate-900/[0.08] hover:border-slate-900/[0.14]'
            }`}
          >
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-900/[0.06] text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-700'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs sm:text-sm font-semibold leading-snug sm:truncate ${
                    active ? 'text-slate-950' : 'text-slate-800 group-hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      active ? 'text-blue-700 font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </div>
              <p
                className={`mt-0.5 text-[11px] sm:text-xs leading-tight truncate ${
                  active ? 'text-slate-600' : 'text-slate-500 group-hover:text-slate-600'
                }`}
              >
                {item.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
