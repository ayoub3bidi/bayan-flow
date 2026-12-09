/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUUpLeft,
  CaretDown,
  CaretUp,
  Check,
  Crown,
  Eye,
  GitMerge,
  Hourglass,
  Lightbulb,
  LockSimple,
  Plus,
  ShieldCheck,
  Prohibit,
  X,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useIsBelowLg } from '../hooks/useIsBelowLg';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useHeaderBottom } from '../hooks/useHeaderBottom';
import { useIdeasBoard } from '../hooks/useIdeasBoard';
import { IDEA_ERRORS } from '../services/ideasService';
import { trackIdeasPanelOpened } from '../services/analyticsEvents';
import {
  drawerPanelVariants,
  sheetPanelVariants,
  fadeOverlayTransition,
  getChromeTransition,
  HOVER_SPRING,
  OVERLAY_CLASS_LIGHT,
  menuAnimate,
  menuExit,
  menuInitial,
  menuTransition,
} from '../motion/chromeMotion';

const PRO_WEIGHT = 3;
const STATUSES = ['considering', 'planned', 'in_progress', 'shipped'];
const STATUS_CHIP = {
  considering: 'bg-surface-elevated text-text-secondary border-border-hover',
  planned: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  in_progress: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  shipped: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
};
const STATUS_DOT = {
  considering: 'bg-slate-400',
  planned: 'bg-sky-500',
  in_progress: 'bg-amber-500',
  shipped: 'bg-emerald-500',
};
const total = idea => idea.votes;
// Private ranking for the admin Board tab only: a Pro vote counts PRO_WEIGHT times.
const score = idea => idea.votes + idea.pro * (PRO_WEIGHT - 1);
const FIELD_CLASS =
  'w-full rounded-lg border border-interactive-border bg-interactive-bg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary transition-shadow focus:outline-none focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/25';
const GHOST_BUTTON =
  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
const expand = reduceMotion => ({
  initial: reduceMotion ? false : { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 },
  transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
});

function useIdeaText() {
  const { t } = useTranslation();
  return idea =>
    idea.proKey
      ? {
          title: t(`pro.features.${idea.proKey}.title`),
          body: t(`pro.features.${idea.proKey}.body`),
        }
      : { title: idea.title, body: idea.body };
}

function useTimeAgo() {
  const { i18n } = useTranslation();
  const rtf = useMemo(
    () => new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }),
    [i18n.language]
  );
  return createdAt => {
    const hours = Math.max(
      0,
      Math.round((Date.now() - Date.parse(createdAt)) / 3_600_000)
    );
    return hours >= 24
      ? rtf.format(-Math.round(hours / 24), 'day')
      : rtf.format(-hours, 'hour');
  };
}

/** Side panel; its trigger lives in the Header. Pro weighting is admin-only, so the public list sorts by raw votes. */
function IdeasPanel({
  isOpen,
  onClose,
  onRequestSignIn,
  onPendingCountChange,
}) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const reduceMotion = useReducedMotion();
  const isMobile = useIsBelowLg();
  const top = useHeaderBottom(isOpen && !isMobile);
  const board = useIdeasBoard(isOpen);
  const badge = board.isAdmin ? board.pendingCount : 0;
  useEffect(() => {
    onPendingCountChange?.(badge);
  }, [badge, onPendingCountChange]);

  useBodyScrollLock(isOpen);

  const isAnonymous = board.isAnonymous;
  useEffect(() => {
    if (isOpen) trackIdeasPanelOpened(!isAnonymous);
  }, [isOpen, isAnonymous]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = e => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {!isMobile && (
              <motion.div
                key="ideas-backdrop"
                className={`fixed inset-0 ${OVERLAY_CLASS_LIGHT} z-40`}
                style={{ top }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fadeOverlayTransition(reduceMotion)}
                onClick={onClose}
                aria-hidden="true"
              />
            )}
            <motion.div
              key="ideas-panel"
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`flex flex-col fixed z-50 overflow-hidden overscroll-contain bg-surface shadow-2xl ${
                isMobile
                  ? 'inset-0'
                  : `bottom-0 ${isRTL ? 'left-0' : 'right-0'} w-full max-w-2xl`
              }`}
              style={isMobile ? undefined : { top }}
              variants={
                isMobile ? sheetPanelVariants() : drawerPanelVariants(isRTL)
              }
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={getChromeTransition(reduceMotion)}
              role="dialog"
              aria-modal="true"
              aria-label={t('ideasBoard.tabLabel')}
            >
              <IdeasBoard
                board={board}
                isMobile={isMobile}
                onClose={onClose}
                onRequestSignIn={onRequestSignIn}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function IdeasBoard({ board, isMobile, onClose, onRequestSignIn }) {
  const { t } = useTranslation();
  const showAdmin = board.isAdmin && board.adminView;

  return (
    <>
      <div
        className={`shrink-0 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-border transition-colors ${
          showAdmin ? 'border-t-4 border-t-violet-500' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-text-primary">
              {showAdmin ? t('ideasBoard.adminTitle') : t('ideasBoard.title')}
            </h2>
            <p className="text-sm text-text-secondary">
              {showAdmin
                ? t('ideasBoard.adminSubtitle')
                : t('ideasBoard.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {board.isAdmin && (
              <button
                type="button"
                onClick={() => board.setAdminView(v => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  showAdmin
                    ? 'bg-surface-elevated text-text-primary hover:bg-border'
                    : 'bg-violet-600 text-white hover:bg-violet-700'
                }`}
              >
                {showAdmin ? (
                  <Eye weight="bold" className="w-4 h-4" aria-hidden />
                ) : (
                  <ShieldCheck weight="bold" className="w-4 h-4" aria-hidden />
                )}
                {showAdmin
                  ? t('ideasBoard.userView')
                  : t('ideasBoard.adminView')}
                {!showAdmin && board.pendingCount > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 text-[11px]">
                    {board.pendingCount}
                  </span>
                )}
              </button>
            )}
            {/* Phones have no outside area to tap, so they keep a close button like the Insight panel. */}
            {isMobile && (
              <button
                type="button"
                onClick={onClose}
                aria-label={t('ideasBoard.close')}
                className="inline-flex items-center justify-center h-touch w-touch min-h-touch min-w-touch rounded-lg bg-surface-elevated text-text-primary hover:bg-border touch-manipulation"
              >
                <X size={20} weight="bold" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 flex flex-col">
        {showAdmin ? (
          <AdminView board={board} />
        ) : (
          <UserView board={board} onRequestSignIn={onRequestSignIn} />
        )}
      </div>
    </>
  );
}

function UserView({ board, onRequestSignIn }) {
  const { t } = useTranslation();
  const ideaText = useIdeaText();
  const reduceMotion = useReducedMotion();
  const [voteDir, setVoteDir] = useState({});
  const [composing, setComposing] = useState(false);
  const [signInHint, setSignInHint] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '', isPro: false });
  const [toast, setToast] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { isAnonymous, plan, creditsLeft } = board;

  const sorted = useMemo(
    () => [...board.ideas].sort((a, b) => total(b) - total(a)),
    [board.ideas]
  );
  const mergedTitle = id => {
    const idea = board.ideas.find(i => i.id === id);
    return idea ? ideaText(idea).title : '';
  };

  const showToast = text => {
    setToast(text);
    setTimeout(() => setToast(''), 3500);
  };

  const toggleVote = id => {
    if (isAnonymous) return setSignInHint(true);
    setVoteDir(d => ({ ...d, [id]: board.voted[id] ? -1 : 1 }));
    board.toggleVote(id).catch(() => showToast(t('ideasBoard.errors.generic')));
  };

  const startSuggest = () =>
    isAnonymous ? setSignInHint(true) : setComposing(true);

  const submit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await board.submit(draft);
      setDraft({ title: '', body: '', isPro: false });
      setComposing(false);
      showToast(
        result.verdict === 'pending'
          ? t('ideasBoard.suggest.thanks')
          : t('ideasBoard.suggest.blocked')
      );
    } catch (error) {
      showToast(
        error.code === IDEA_ERRORS.CREDIT_LIMIT
          ? t('ideasBoard.errors.creditLimit')
          : t('ideasBoard.errors.generic')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    !submitting &&
    draft.title.trim().length >= 8 &&
    draft.body.trim().length >= 15;

  return (
    <>
      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 min-h-0 space-y-3">
        <AnimatePresence initial={false}>
          {signInHint && (
            <motion.div
              key="sign-in-hint"
              initial={reduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-3 text-sm"
            >
              <span className="flex items-start gap-2.5 text-text-primary">
                <LockSimple
                  weight="bold"
                  className="w-4 h-4 mt-0.5 shrink-0 text-violet-500"
                  aria-hidden
                />
                <span>
                  {t('ideasBoard.signIn.lead')}{' '}
                  <span className="text-text-secondary">
                    {t('ideasBoard.signIn.body')}
                  </span>
                </span>
              </span>
              <button
                type="button"
                onClick={onRequestSignIn}
                className="shrink-0 rounded-lg bg-violet-600 hover:bg-violet-700 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
              >
                {t('ideasBoard.signIn.cta')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className={`rounded-xl border transition-colors duration-200 ${
            composing
              ? 'border-violet-500/40 bg-surface-elevated'
              : 'border-dashed border-border-hover hover:border-violet-500/50'
          }`}
        >
          <button
            type="button"
            onClick={composing ? () => setComposing(false) : startSuggest}
            disabled={!composing && !isAnonymous && creditsLeft <= 0}
            aria-expanded={composing}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm text-text-secondary hover:text-text-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center gap-2 font-medium text-text-primary">
              <Lightbulb
                weight={composing ? 'fill' : 'bold'}
                className="w-4 h-4 text-violet-500"
                aria-hidden
              />
              {t('ideasBoard.suggest.trigger')}
            </span>
            {!isAnonymous && (
              <span className="text-xs text-text-tertiary">
                {t('ideasBoard.suggest.credits', {
                  left: creditsLeft,
                  total: board.creditLimit,
                })}
              </span>
            )}
          </button>

          <AnimatePresence initial={false}>
            {composing && (
              <motion.form
                key="composer"
                onSubmit={submit}
                {...expand(reduceMotion)}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3">
                  <div>
                    <label
                      htmlFor="idea-title"
                      className="mb-1.5 block text-xs font-medium text-text-secondary"
                    >
                      {t('ideasBoard.suggest.titleLabel')}
                    </label>
                    <input
                      id="idea-title"
                      autoFocus
                      maxLength={80}
                      value={draft.title}
                      onChange={e =>
                        setDraft(d => ({ ...d, title: e.target.value }))
                      }
                      placeholder={t('ideasBoard.suggest.titlePlaceholder')}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <label
                        htmlFor="idea-body"
                        className="block text-xs font-medium text-text-secondary"
                      >
                        {t('ideasBoard.suggest.bodyLabel')}
                      </label>
                      <span className="text-[11px] tabular-nums text-text-tertiary">
                        {draft.body.length}/500
                      </span>
                    </div>
                    <textarea
                      id="idea-body"
                      maxLength={500}
                      rows={3}
                      value={draft.body}
                      onChange={e =>
                        setDraft(d => ({ ...d, body: e.target.value }))
                      }
                      placeholder={t('ideasBoard.suggest.bodyPlaceholder')}
                      className={`${FIELD_CLASS} resize-none`}
                    />
                  </div>
                  <div>
                    <span
                      id="idea-tier"
                      className="mb-1.5 block text-xs font-medium text-text-secondary"
                    >
                      {t('ideasBoard.suggest.tierLabel')}
                    </span>
                    <TierToggle
                      labelledBy="idea-tier"
                      value={draft.isPro}
                      onChange={isPro => setDraft(d => ({ ...d, isPro }))}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-text-tertiary">
                      {t('ideasBoard.suggest.reviewNote')}
                    </span>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setComposing(false)}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface hover:text-text-primary transition-colors cursor-pointer"
                      >
                        {t('ideasBoard.suggest.cancel')}
                      </button>
                      <button
                        type="submit"
                        disabled={!canSubmit}
                        className="rounded-lg bg-violet-600 hover:bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {t('ideasBoard.suggest.submit')}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {board.mine.map(s => (
            <motion.div key={s.id} {...expand(reduceMotion)}>
              <MySubmission sub={s} mergedTitle={mergedTitle(s.mergedInto)} />
            </motion.div>
          ))}
        </AnimatePresence>

        <ul className="space-y-2">
          {sorted.map(idea => {
            const isVoted = Boolean(board.voted[idea.id]);
            const dir = voteDir[idea.id] ?? 1;
            const text = ideaText(idea);
            return (
              <motion.li
                key={idea.id}
                layout={!reduceMotion}
                transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                className="flex gap-3 rounded-xl border border-border-hover bg-surface p-3"
              >
                <motion.button
                  type="button"
                  whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                  onClick={() => toggleVote(idea.id)}
                  aria-pressed={isVoted}
                  aria-label={t('ideasBoard.upvote', { title: text.title })}
                  className={`flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-lg border cursor-pointer transition-colors ${
                    isVoted
                      ? 'border-theme-primary bg-theme-primary text-white'
                      : 'border-border-hover text-text-primary hover:border-theme-primary'
                  }`}
                >
                  <CaretUp weight="bold" className="w-4 h-4" aria-hidden />
                  <span className="relative block h-5 w-full overflow-hidden text-center text-sm font-bold tabular-nums">
                    <AnimatePresence initial={false} mode="popLayout">
                      <motion.span
                        key={total(idea)}
                        className="block"
                        initial={
                          reduceMotion ? false : { y: dir * 14, opacity: 0 }
                        }
                        animate={{ y: 0, opacity: 1 }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { y: dir * -14, opacity: 0 }
                        }
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                      >
                        {total(idea)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </motion.button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      dir="auto"
                      className="text-sm font-semibold text-text-primary"
                    >
                      {text.title}
                    </h3>
                    <StatusChip status={idea.status} />
                    {idea.isPro && <ProChip />}
                  </div>
                  <p
                    dir="auto"
                    className="mt-0.5 text-sm text-text-secondary leading-snug"
                  >
                    {text.body}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-text-tertiary">
                    {idea.pro > 0 && (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                        <Crown
                          weight="fill"
                          className="w-3.5 h-3.5"
                          aria-hidden
                        />
                        {t('ideasBoard.proVotes', { count: idea.pro })}
                      </span>
                    )}
                    {idea.community && <span>{t('ideasBoard.community')}</span>}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>

        {plan !== 'pro' && (
          <p className="pt-2 text-center text-xs text-text-tertiary">
            {t('ideasBoard.proFooter')}{' '}
            <Link
              to="/pro"
              className="font-medium text-text-secondary underline decoration-violet-500/60 underline-offset-2 hover:text-text-primary hover:decoration-violet-500 transition-colors"
            >
              {t('ideasBoard.proFooterLink')}
            </Link>
          </p>
        )}
      </div>

      <Toast text={toast} />
    </>
  );
}

function reasonText(t, sub) {
  return sub.rule ? t(`ideasBoard.reasons.${sub.rule}`) : sub.reason;
}

function MySubmission({ sub, mergedTitle }) {
  const { t } = useTranslation();
  const config = {
    pending: {
      icon: Hourglass,
      tone: 'text-amber-500',
      label: t('ideasBoard.mine.pending'),
    },
    rejected: {
      icon: Prohibit,
      tone: 'text-text-tertiary',
      label: t('ideasBoard.mine.notPlanned'),
    },
    auto_rejected: {
      icon: Prohibit,
      tone: 'text-text-tertiary',
      label: t('ideasBoard.mine.notPlanned'),
    },
    merged: {
      icon: GitMerge,
      tone: 'text-violet-500',
      label: t('ideasBoard.mine.merged', { title: mergedTitle }),
    },
  }[sub.state];
  const Icon = config.icon;
  const reason = reasonText(t, sub);

  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-border-hover px-4 py-3">
      <Icon
        weight="bold"
        className={`w-4 h-4 mt-0.5 shrink-0 ${config.tone}`}
        aria-hidden
      />
      <div className="min-w-0">
        <p
          dir="auto"
          className="text-sm font-semibold text-text-primary truncate"
        >
          {sub.title}
        </p>
        <p className="text-xs text-text-tertiary">
          {config.label}
          {reason && ` · ${reason}`}
        </p>
      </div>
    </div>
  );
}

function AdminView({ board }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState('queue');
  const [toast, setToast] = useState('');
  const pending = board.submissions.filter(s => s.state === 'pending');
  const filtered = board.submissions.filter(s => s.state === 'auto_rejected');

  const showToast = text => {
    setToast(text);
    setTimeout(() => setToast(''), 3000);
  };
  // Every admin write: success toast, or a generic error when the server refuses.
  const run = (promise, doneText) =>
    promise.then(
      () => showToast(doneText),
      () => showToast(t('ideasBoard.errors.generic'))
    );

  return (
    <>
      <div className="shrink-0 px-5 pt-3">
        <div
          role="tablist"
          className="flex rounded-lg border-2 border-(--color-border-strong) overflow-hidden bg-surface-elevated"
        >
          {[
            ['queue', t('ideasBoard.admin.queue', { count: pending.length })],
            ['board', t('ideasBoard.admin.board')],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex-1 px-3 py-2 min-h-11 text-sm font-medium transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-violet-600 text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        data-admin-scroll
        className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 min-h-0 space-y-3"
      >
        {tab === 'queue' ? (
          <QueueTab
            board={board}
            pending={pending}
            filtered={filtered}
            onDone={run}
          />
        ) : (
          <BoardTab board={board} onDone={run} />
        )}
      </div>

      <Toast text={toast} />
    </>
  );
}

function QueueTab({ board, pending, filtered, onDone }) {
  const { t } = useTranslation();
  const timeAgo = useTimeAgo();
  const reduceMotion = useReducedMotion();
  const [showFiltered, setShowFiltered] = useState(false);

  return (
    <>
      {pending.length === 0 && (
        <div className="rounded-xl border border-dashed border-border-hover px-4 py-8 text-center">
          <Check
            weight="bold"
            className="mx-auto mb-2 w-6 h-6 text-emerald-500"
            aria-hidden
          />
          <p className="text-sm font-medium text-text-primary">
            {t('ideasBoard.admin.caughtUp')}
          </p>
          <p className="text-xs text-text-tertiary">
            {t('ideasBoard.admin.caughtUpHint')}
          </p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {pending.map(sub => (
          <motion.div key={sub.id} {...expand(reduceMotion)}>
            <QueueCard board={board} sub={sub} onDone={onDone} />
          </motion.div>
        ))}
      </AnimatePresence>

      {filtered.length > 0 && (
        <div className="rounded-xl border border-border-hover">
          <button
            type="button"
            onClick={() => setShowFiltered(v => !v)}
            aria-expanded={showFiltered}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm cursor-pointer"
          >
            <span className="flex items-center gap-2 font-medium text-text-secondary">
              <Prohibit weight="bold" className="w-4 h-4" aria-hidden />
              {t('ideasBoard.admin.autoFiltered', { count: filtered.length })}
            </span>
            <CaretDown
              weight="bold"
              className={`w-4 h-4 text-text-tertiary transition-transform ${showFiltered ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
          <AnimatePresence initial={false}>
            {showFiltered && (
              <motion.div {...expand(reduceMotion)} className="overflow-hidden">
                <div className="space-y-2 px-4 pb-4">
                  <p className="text-xs text-text-tertiary">
                    {t('ideasBoard.admin.autoFilteredHint')}
                  </p>
                  {filtered.map(sub => (
                    <div
                      key={sub.id}
                      className="flex items-start justify-between gap-3 rounded-lg bg-surface-elevated px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-text-primary truncate">
                          {sub.title}
                        </p>
                        <p className="text-xs text-text-tertiary truncate">
                          {sub.author.name} · {timeAgo(sub.createdAt)} ·{' '}
                          {reasonText(t, sub)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onDone(
                            board.restore(sub),
                            t('ideasBoard.admin.restored')
                          );
                        }}
                        className={`${GHOST_BUTTON} shrink-0 text-text-secondary hover:bg-border hover:text-text-primary`}
                      >
                        <ArrowUUpLeft
                          weight="bold"
                          className="w-3.5 h-3.5 rtl:-scale-x-100"
                          aria-hidden
                        />
                        {t('ideasBoard.admin.restore')}
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}

function QueueCard({ board, sub, onDone }) {
  const { t } = useTranslation();
  const ideaText = useIdeaText();
  const timeAgo = useTimeAgo();
  const reduceMotion = useReducedMotion();
  const [title, setTitle] = useState(sub.title);
  const [isPro, setIsPro] = useState(sub.isPro);
  const [mode, setMode] = useState(null); // null | 'reject' | 'merge'
  const [reason, setReason] = useState('');
  const [mergeTarget, setMergeTarget] = useState('');

  return (
    <div className="rounded-xl border border-border-hover bg-surface p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-text-tertiary">
        <span className="font-medium text-text-secondary">
          {sub.author.name}
        </span>
        {sub.author.plan === 'pro' ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 font-medium text-amber-600 dark:text-amber-400">
            <Crown weight="fill" className="w-3 h-3" aria-hidden />
            {t('ideasBoard.plan.pro')}
          </span>
        ) : (
          <span className="rounded-full bg-surface-elevated px-2 py-0.5 font-medium">
            {t('ideasBoard.plan.free')}
          </span>
        )}
        <span>· {timeAgo(sub.createdAt)}</span>
      </div>

      <label htmlFor={`title-${sub.id}`} className="sr-only">
        {t('ideasBoard.suggest.titleLabel')}
      </label>
      <input
        id={`title-${sub.id}`}
        dir="auto"
        value={title}
        maxLength={80}
        onChange={e => setTitle(e.target.value)}
        title={t('ideasBoard.admin.editTitle')}
        className="-mx-2 mb-1 w-[calc(100%+1rem)] rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-text-primary hover:border-border-hover focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/25"
      />
      <p dir="auto" className="text-sm text-text-secondary leading-snug">
        {sub.body}
      </p>
      <div className="mt-3">
        <TierToggle
          value={isPro}
          onChange={setIsPro}
          ariaLabel={t('ideasBoard.admin.tierOf', { title })}
        />
      </div>

      <AnimatePresence initial={false} mode="wait">
        {mode === 'reject' && (
          <motion.div
            key="reject"
            {...expand(reduceMotion)}
            className="overflow-hidden"
          >
            <div className="pt-3">
              <input
                autoFocus
                value={reason}
                maxLength={120}
                onChange={e => setReason(e.target.value)}
                placeholder={t('ideasBoard.admin.rejectReason')}
                aria-label={t('ideasBoard.admin.rejectReason')}
                className={FIELD_CLASS}
              />
            </div>
          </motion.div>
        )}
        {mode === 'merge' && (
          // No overflow-hidden here: the picker menu must be able to spill out.
          <motion.div
            key="merge"
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="pt-3">
              <Picker
                variant="field"
                value={mergeTarget}
                placeholder={t('ideasBoard.admin.duplicateOf')}
                ariaLabel={t('ideasBoard.admin.duplicateOf')}
                onChange={setMergeTarget}
                options={board.ideas.map(i => ({
                  value: i.id,
                  label: ideaText(i).title,
                }))}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5">
        {mode ? (
          <>
            <button
              type="button"
              onClick={() => setMode(null)}
              className={`${GHOST_BUTTON} text-text-secondary hover:bg-surface-elevated`}
            >
              {t('ideasBoard.admin.cancel')}
            </button>
            {mode === 'reject' ? (
              <button
                type="button"
                onClick={() => {
                  onDone(
                    board.reject(sub, reason),
                    t('ideasBoard.admin.rejected')
                  );
                }}
                className={`${GHOST_BUTTON} bg-rose-600 text-white hover:bg-rose-700`}
              >
                {t('ideasBoard.admin.confirmReject')}
              </button>
            ) : (
              <button
                type="button"
                disabled={!mergeTarget}
                onClick={() => {
                  onDone(
                    board.merge(sub, mergeTarget),
                    t('ideasBoard.admin.merged')
                  );
                }}
                className={`${GHOST_BUTTON} bg-violet-600 text-white hover:bg-violet-700`}
              >
                {t('ideasBoard.admin.merge')}
              </button>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setMode('merge')}
              className={`${GHOST_BUTTON} text-text-secondary hover:bg-surface-elevated hover:text-text-primary`}
            >
              <GitMerge weight="bold" className="w-3.5 h-3.5" aria-hidden />
              {t('ideasBoard.admin.duplicate')}
            </button>
            <button
              type="button"
              onClick={() => setMode('reject')}
              className={`${GHOST_BUTTON} text-rose-500 hover:bg-rose-500/10`}
            >
              <Prohibit weight="bold" className="w-3.5 h-3.5" aria-hidden />
              {t('ideasBoard.admin.reject')}
            </button>
            <button
              type="button"
              disabled={title.trim().length < 3}
              onClick={() => {
                onDone(
                  board.approve(sub, title.trim(), isPro),
                  t('ideasBoard.admin.approved')
                );
              }}
              className={`${GHOST_BUTTON} bg-emerald-600 text-white hover:bg-emerald-700`}
            >
              <Check weight="bold" className="w-3.5 h-3.5" aria-hidden />
              {t('ideasBoard.admin.approve')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function BoardTab({ board, onDone }) {
  const { t } = useTranslation();
  const ideaText = useIdeaText();
  const reduceMotion = useReducedMotion();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '' });
  const ranked = useMemo(
    () => [...board.ideas].sort((a, b) => score(b) - score(a)),
    [board.ideas]
  );
  const statusOptions = STATUSES.map(s => ({
    value: s,
    label: t(`ideasBoard.status.${s}`),
    dot: STATUS_DOT[s],
  }));

  return (
    <>
      <p className="text-xs text-text-tertiary">
        {t('ideasBoard.admin.rankHint', { weight: PRO_WEIGHT })}
      </p>

      <div
        className={`rounded-xl border transition-colors duration-200 ${
          adding
            ? 'border-violet-500/40 bg-surface-elevated'
            : 'border-dashed border-border-hover hover:border-violet-500/50'
        }`}
      >
        <button
          type="button"
          onClick={() => setAdding(v => !v)}
          aria-expanded={adding}
          className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-text-primary cursor-pointer"
        >
          <Plus weight="bold" className="w-4 h-4 text-violet-500" aria-hidden />
          {t('ideasBoard.admin.addIdea')}
        </button>
        <AnimatePresence initial={false}>
          {adding && (
            <motion.form
              {...expand(reduceMotion)}
              className="overflow-hidden"
              onSubmit={e => {
                e.preventDefault();
                onDone(board.addIdea(draft), t('ideasBoard.admin.published'));
                setDraft({ title: '', body: '' });
                setAdding(false);
              }}
            >
              <div className="space-y-2 px-4 pb-4">
                <input
                  autoFocus
                  maxLength={80}
                  value={draft.title}
                  onChange={e =>
                    setDraft(d => ({ ...d, title: e.target.value }))
                  }
                  placeholder={t('ideasBoard.admin.addTitle')}
                  aria-label={t('ideasBoard.admin.addTitle')}
                  className={FIELD_CLASS}
                />
                <textarea
                  rows={2}
                  maxLength={500}
                  value={draft.body}
                  onChange={e =>
                    setDraft(d => ({ ...d, body: e.target.value }))
                  }
                  placeholder={t('ideasBoard.admin.addBody')}
                  aria-label={t('ideasBoard.admin.addBody')}
                  className={`${FIELD_CLASS} resize-none`}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={draft.title.trim().length < 3}
                    className="rounded-lg bg-violet-600 hover:bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t('ideasBoard.admin.publish')}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <ul className="space-y-2">
        {ranked.map((idea, index) => {
          const title = ideaText(idea).title;
          return (
            <motion.li
              key={idea.id}
              layout={!reduceMotion}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="flex items-center gap-3 rounded-xl border border-border-hover bg-surface p-3"
            >
              <span className="w-6 shrink-0 text-center text-sm font-bold tabular-nums text-text-tertiary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  dir="auto"
                  className="text-sm font-semibold text-text-primary truncate"
                >
                  {title}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-text-tertiary tabular-nums">
                  <span>
                    {t('ideasBoard.admin.votes', { count: total(idea) })}
                  </span>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                    <Crown weight="fill" className="w-3.5 h-3.5" aria-hidden />
                    {idea.pro}
                  </span>
                  <span aria-hidden>·</span>
                  <span className="font-semibold text-violet-500">
                    {t('ideasBoard.admin.score', { score: score(idea) })}
                  </span>
                </p>
              </div>
              <TierToggle
                compact
                value={idea.isPro}
                ariaLabel={t('ideasBoard.admin.tierOf', { title })}
                onChange={isPro =>
                  onDone(
                    board.setPro(idea.id, isPro),
                    t('ideasBoard.admin.tierChanged')
                  )
                }
              />
              <Picker
                variant="chip"
                value={idea.status}
                options={statusOptions}
                ariaLabel={t('ideasBoard.admin.statusOf', { title })}
                chipClass={STATUS_CHIP[idea.status]}
                onChange={status =>
                  onDone(
                    board.setStatus(idea.id, status),
                    t('ideasBoard.admin.statusChanged')
                  )
                }
              />
            </motion.li>
          );
        })}
      </ul>
    </>
  );
}

/**
 * Small listbox in the house dropdown style (GraphScenarioDropdown motion).
 * variant "chip": coloured status pill; "field": full-width form control.
 */
function Picker({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder,
  variant = 'chip',
  chipClass = '',
}) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const rootRef = useRef(null);
  const selected = options.find(o => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = e => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const toggle = () => {
    if (!open) {
      // Flip upward near the bottom of the scroll area so the menu isn't cut off.
      const rect = rootRef.current.getBoundingClientRect();
      const area = rootRef.current
        .closest('[data-admin-scroll]')
        ?.getBoundingClientRect();
      setOpenUp((area?.bottom ?? window.innerHeight) - rect.bottom < 230);
    }
    setOpen(v => !v);
  };

  const onKeyDown = e => {
    if (!open) return;
    if (e.key === 'Escape') {
      // Close only the menu, not the whole panel.
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setOpen(false);
      rootRef.current.querySelector('button')?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...rootRef.current.querySelectorAll('[role=option]')];
    const current = items.indexOf(document.activeElement);
    const next =
      e.key === 'ArrowDown'
        ? Math.min(items.length - 1, current + 1)
        : Math.max(0, current - 1);
    items[next]?.focus();
  };

  const isChip = variant === 'chip';

  return (
    <div
      ref={rootRef}
      className={`relative ${isChip ? 'shrink-0' : 'w-full'}`}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={
          isChip
            ? `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 ${chipClass}`
            : `${FIELD_CLASS} flex items-center justify-between gap-2 text-start cursor-pointer`
        }
      >
        {selected?.dot && (
          <span
            className={`h-2 w-2 rounded-full ${selected.dot}`}
            aria-hidden
          />
        )}
        <span
          className={`truncate ${!selected && !isChip ? 'text-text-tertiary' : ''}`}
        >
          {selected?.label ?? placeholder}
        </span>
        <CaretDown
          weight="bold"
          className={`w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={ariaLabel}
            initial={menuInitial(reduceMotion)}
            animate={menuAnimate()}
            exit={menuExit(reduceMotion)}
            transition={menuTransition(reduceMotion)}
            onAnimationStart={() => {
              // Focus the selected option (or the first) so arrow keys work right away.
              const items = rootRef.current?.querySelectorAll('[role=option]');
              const index = Math.max(
                0,
                options.findIndex(o => o.value === value)
              );
              items?.[index]?.focus();
            }}
            className={`absolute z-20 ${isChip ? 'end-0 w-max min-w-48' : 'start-0 w-full'} ${
              openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
            } max-h-60 overflow-y-auto rounded-xl border border-(--color-border-strong) bg-surface-elevated p-1 shadow-xl`}
          >
            {options.map(option => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm transition-colors cursor-pointer hover:bg-border focus:bg-border focus:outline-none ${
                    isSelected
                      ? 'font-semibold text-text-primary'
                      : 'text-text-secondary'
                  }`}
                >
                  {option.dot && (
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${option.dot}`}
                      aria-hidden
                    />
                  )}
                  <span
                    className={`min-w-0 flex-1 ${isChip ? 'whitespace-nowrap' : 'truncate'}`}
                  >
                    {option.label}
                  </span>
                  {isSelected && (
                    <Check
                      weight="bold"
                      className="w-4 h-4 shrink-0 text-violet-500"
                      aria-hidden
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusChip({ status }) {
  const { t } = useTranslation();
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_CHIP[status]}`}
    >
      {t(`ideasBoard.status.${status}`)}
    </span>
  );
}

function ProChip() {
  const { t } = useTranslation();
  return (
    <span
      title={t('ideasBoard.proChipHint')}
      className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400"
    >
      <Crown weight="fill" className="w-3 h-3" aria-hidden />
      {t('ideasBoard.proChip')}
      <span className="sr-only">: {t('ideasBoard.proChipHint')}</span>
    </span>
  );
}

/** Free | Pro segmented control. */
function TierToggle({
  value,
  onChange,
  labelledBy,
  ariaLabel,
  compact = false,
}) {
  const { t } = useTranslation();
  const size = compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className="inline-flex shrink-0 rounded-lg border border-border-hover bg-surface p-0.5"
    >
      {[false, true].map(pro => (
        <button
          key={String(pro)}
          type="button"
          role="radio"
          aria-checked={value === pro}
          onClick={() => value !== pro && onChange(pro)}
          className={`inline-flex items-center gap-1 rounded-md font-semibold transition-colors cursor-pointer ${size} ${
            value === pro
              ? pro
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                : 'bg-surface-elevated text-text-primary shadow-sm'
              : 'text-text-tertiary hover:text-text-primary'
          }`}
        >
          {pro && <Crown weight="fill" className="w-3 h-3" aria-hidden />}
          {t(pro ? 'ideasBoard.tier.pro' : 'ideasBoard.tier.free')}
        </button>
      ))}
    </div>
  );
}

function Toast({ text }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-max max-w-[calc(100%-2rem)] rounded-xl bg-text-primary px-4 py-2.5 text-center text-sm text-surface shadow-xl"
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default IdeasPanel;
