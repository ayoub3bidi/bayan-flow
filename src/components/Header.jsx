/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */
import { GitBranch, MegaphoneSimple } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import GitHubRepoBadge from './GitHubRepoBadge';
import UserMenu from './UserMenu';

/**
 * @param {Function} [props.onOpenIdeas] - Opens the Ideas board (visualizer only); omitted hides the button
 * @param {number} [props.ideasBadge] - Admin pending-review count shown on the Ideas button
 * @param {boolean} [props.ideasDisabled] - Another side panel is open; one panel at a time
 */
function Header({
  hideLanguageSwitcher = false,
  onOpenIdeas,
  ideasBadge = 0,
  ideasDisabled = false,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const branchName = (import.meta.env.VITE_GIT_BRANCH ?? '').trim();
  const isDevBranch =
    !!branchName && !['main', 'master', 'production'].includes(branchName);
  const devSiteUrl =
    import.meta.env.VITE_DEV_SITE_URL || 'https://dev.bayanflow.com';

  const isAppPage = location.pathname.startsWith('/app');
  const showThemeToggle =
    isAppPage ||
    location.pathname.startsWith('/settings') ||
    location.pathname === '/journey' ||
    location.pathname === '/learn' ||
    location.pathname === '/pro';

  const handleLogoClick = () => {
    navigate(isAppPage ? '/' : '/app');
  };

  // Desktop: above the side panels (z-50/60) so header menus stay usable while one is open; below modals (z-100).
  return (
    <header className="w-full relative z-40 lg:z-70" role="banner">
      {/* Glass morphism background */}
      <div className="absolute inset-0 bg-(--color-glass-bg) backdrop-blur-lg border-b border-(--color-glass-border) shadow-lg" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          className="flex items-center justify-between h-12 sm:h-14 gap-1 sm:gap-2 md:gap-4"
          role="navigation"
          aria-label={t('a11y.mainNavigation')}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
            <div
              className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 cursor-pointer"
              onClick={handleLogoClick}
              role="button"
              aria-label={t('a11y.goToLanding')}
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleLogoClick();
                }
              }}
            >
              <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 bg-linear-to-br from-blue-500 to-blue-600 rounded-lg shadow-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  {/* Bayan Flow logo - representing clarity through flowing waves */}
                  <path
                    d="M3 7C3 7 6 4 12 4C18 4 21 7 21 7"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.95"
                  />
                  <path
                    d="M3 12C3 12 6 9 12 9C18 9 21 12 21 12"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.75"
                  />
                  <path
                    d="M3 17C3 17 6 14 12 14C18 14 21 17 21 17"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.55"
                  />
                  {/* Clarity dot */}
                  <circle
                    cx="12"
                    cy="12"
                    r="1.5"
                    fill="white"
                    fillOpacity="0.9"
                  />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-text-primary tracking-tight leading-tight truncate">
                  {t('header.title')}
                </span>
                <p className="text-[9px] sm:text-[10px] text-text-secondary hidden sm:block leading-tight mt-0.5 truncate">
                  {t('header.subtitle')}
                </p>
              </div>
            </div>

            {isDevBranch && (
              <a
                href={devSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-100 text-green-900 text-xs font-medium border border-green-200 shadow-sm hover:shadow-md transition-all animate-pulse"
                aria-label={`Dev site — branch ${branchName}`}
                title={`Dev preview — branch: ${branchName}`}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <GitBranch weight="bold" className="w-3 h-3" />
                <span className="font-mono tabular-nums text-xs">
                  {branchName}
                </span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
            {isAppPage && onOpenIdeas && (
              <button
                type="button"
                onClick={onOpenIdeas}
                disabled={ideasDisabled}
                className="relative hidden lg:inline-flex disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-violet-500/10 disabled:hover:border-violet-500/30 items-center gap-1.5 h-9 px-3 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 text-sm font-medium hover:bg-violet-500/20 hover:border-violet-500/50 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                aria-label={
                  ideasBadge
                    ? t('ideasBoard.tabLabelPending', { count: ideasBadge })
                    : t('ideasBoard.tabLabel')
                }
                title={
                  ideasDisabled
                    ? t('ideasBoard.closePanelFirst')
                    : t('ideasBoard.tabLabel')
                }
              >
                <MegaphoneSimple
                  size={18}
                  weight="bold"
                  aria-hidden="true"
                  className="shrink-0 rtl:-scale-x-100"
                />
                <span>{t('ideasBoard.tabLabel')}</span>
                {ideasBadge > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-[11px] font-bold leading-5 text-center text-white shadow ring-2 ring-bg">
                    {ideasBadge}
                  </span>
                )}
              </button>
            )}
            {isAppPage && (
              <div className="hidden lg:block">
                <GitHubRepoBadge />
              </div>
            )}
            {!hideLanguageSwitcher && <LanguageSwitcher />}
            {showThemeToggle && (
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            )}
            <UserMenu
              variant={isAppPage ? 'compact' : 'landing'}
              hideAvatar={!isAppPage}
            />
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
