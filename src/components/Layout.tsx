import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Sun, Moon, ArrowUpRight, Menu, X } from 'lucide-react';
import { REPO_META } from '../data/sattvaData';
import { DotPattern } from './magicui/DotPattern';

export type ThemeMode = 'light' | 'dark';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', code: '01' },
  { to: '/pipeline', label: 'Pipeline & 3D Lab', code: '02' },
  { to: '/evidence', label: 'Evidence & Ledger', code: '03' },
  { to: '/capabilities', label: 'Capabilities', code: '04' },
  { to: '/docs', label: 'Docs & Quickstart', code: '05' },
];

export function Layout({
  theme,
  onToggleTheme,
  children,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative">
      <DotPattern width={24} height={24} cr={1} />

      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor:
            theme === 'light'
              ? 'rgba(245, 247, 245, 0.88)'
              : 'rgba(9, 14, 13, 0.88)',
        }}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="0.75"
                y="0.75"
                width="30.5"
                height="30.5"
                rx="6"
                stroke="var(--border-strong)"
                strokeWidth="1.5"
                fill="var(--bg-surface)"
              />
              <path
                d="M7 10H14V22H25"
                stroke="var(--accent-copper)"
                strokeWidth="2.2"
              />
              <path
                d="M19 6V14H26"
                stroke="var(--ink-muted)"
                strokeWidth="1.4"
              />
              <rect
                x="5"
                y="8"
                width="4"
                height="4"
                rx="1"
                fill="var(--ink-primary)"
              />
              <rect
                x="23"
                y="20"
                width="4"
                height="4"
                rx="1"
                fill="var(--status-pass)"
              />
            </svg>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-[15px] tracking-tight">
                SattvaRoute
              </span>
              <span
                className="font-mono text-[10px] mt-0.5"
                style={{ color: 'var(--ink-muted)' }}
              >
                ORFS {REPO_META.orfsShort}
              </span>
            </div>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 text-[13px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 border ${
                    isActive
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]'
                  }`
                }
              >
                <span
                  className="font-mono text-[10px]"
                  style={{ color: 'var(--accent-copper)' }}
                >
                  {item.code}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-mono rounded-[8px] border cursor-pointer transition-colors hover:bg-[var(--bg-inset)]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--ink-secondary)',
              }}
              aria-label={`Switch to ${
                theme === 'light' ? 'Obsidian Dark' : 'Proof Light'
              } theme`}
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Obsidian Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Proof Light</span>
                </>
              )}
            </button>

            <a
              href={REPO_META.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono rounded-[8px] border transition-colors"
              style={{
                borderColor: 'var(--accent-copper)',
                backgroundColor: 'var(--accent-copper)',
                color: theme === 'light' ? '#FFFFFF' : '#090E0D',
              }}
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-1.5 rounded-[8px] border cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
              }}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="lg:hidden border-t px-4 py-3 space-y-1"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 text-sm font-medium rounded-[8px] border ${
                    isActive
                      ? 'border-[var(--border-strong)] bg-[var(--bg-inset)]'
                      : 'border-transparent'
                  }`
                }
              >
                <span
                  className="font-mono text-xs mr-2"
                  style={{ color: 'var(--accent-copper)' }}
                >
                  {item.code}
                </span>
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer
        className="border-t mt-24"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-display font-bold">
              SattvaRoute{' '}
              <span
                className="font-mono font-normal text-[11px] ml-1.5"
                style={{ color: 'var(--ink-muted)' }}
              >
                v{REPO_META.version} · Research prototype · Not signoff
              </span>
            </div>
            <div style={{ color: 'var(--ink-muted)' }}>
              Validated on Nangate45 + fakeram45_64x32 under pinned ORFS{' '}
              <code>{REPO_META.orfsShort}</code> · MIT license
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="hover:underline"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
