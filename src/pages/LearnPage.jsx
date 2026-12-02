/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Cube,
  GoogleLogo,
  Path,
  Sparkle,
  Stack,
} from '@phosphor-icons/react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PathNode from '../components/learn/PathNode';
import BigOLesson from '../components/learn/BigOLesson';
import { getPathOffset } from '../components/learn/learnHelpers';
import SignInPromptModal from '../components/SignInPromptModal';
import { useAuth } from '../hooks/useAuth';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { CATEGORY_CONFIG } from '../registry/categoryConfig';
import { canAccessAlgorithm } from '../services/entitlementService';
import {
  BIG_O_LESSON_ID,
  COMPLETABLE_NODES,
  LEARNING_UNITS,
  getNodeAppLink,
} from '../constants/learningPath';
import {
  trackLearningNodeClicked,
  trackLearningPathViewed,
  trackUpgradeModalViewed,
} from '../services/analyticsEvents';

// Unit banner colours cycle through the theme accents; darkened so white text stays readable.
const UNIT_ACCENTS = [
  '--color-primary',
  '--color-accent-secondary',
  '--color-success',
  '--color-accent-tertiary',
  '--color-accent',
  '--color-warning',
];

const NODE_COPY = {
  'soon.dataStructures': { label: 'dataStructures', icon: Stack },
  'pro.quizExam': { label: 'quizExam', icon: Sparkle },
  'pro.comparison': { label: 'comparison', icon: Sparkle },
};

function accentStyle(index) {
  const accent = `var(${UNIT_ACCENTS[index % UNIT_ACCENTS.length]})`;
  return {
    '--node-fill': `color-mix(in srgb, ${accent} 88%, black)`,
    '--node-edge': `color-mix(in srgb, ${accent} 62%, black)`,
  };
}

function LearnPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const {
    completed,
    isLoading: isProgressLoading,
    markComplete,
  } = useLearningProgress(user);
  const [isBigOOpen, setIsBigOOpen] = useState(false);
  const [gatedFeature, setGatedFeature] = useState(null);
  const trackedViewRef = useRef(false);
  const isRtl = i18n.dir() === 'rtl';

  const currentNodeId = useMemo(
    () => COMPLETABLE_NODES.find(n => !completed.has(n.id))?.id ?? null,
    [completed]
  );
  const doneCount = COMPLETABLE_NODES.filter(n => completed.has(n.id)).length;
  const totalCount = COMPLETABLE_NODES.length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (trackedViewRef.current || isAuthLoading || isProgressLoading) return;
    trackedViewRef.current = true;
    trackLearningPathViewed(isAuthenticated, doneCount);
  }, [isAuthLoading, isProgressLoading, isAuthenticated, doneCount]);

  // Signing in from the prompt closes it; the path then shows real progress.
  useEffect(() => {
    if (isAuthenticated) setGatedFeature(null);
  }, [isAuthenticated]);

  const openSignIn = () => {
    trackUpgradeModalViewed('learning_path');
    setGatedFeature('learning_path');
  };

  const getState = node => {
    if (node.kind === 'soon' || node.kind === 'pro') return node.kind;
    if (completed.has(node.id)) return 'done';
    return node.id === currentNodeId ? 'current' : 'upcoming';
  };

  const isLocked = node =>
    node.kind === 'algorithm' &&
    !isAuthLoading &&
    !canAccessAlgorithm(node.algorithmKey, node.category, user);

  const handleNodeClick = node => {
    trackLearningNodeClicked(node.id, getState(node), isAuthenticated);
    if (node.kind === 'lesson') {
      setIsBigOOpen(true);
    } else if (node.kind === 'pro') {
      navigate('/pro?source=app');
    } else if (node.kind === 'algorithm') {
      if (isLocked(node)) openSignIn();
      else navigate(getNodeAppLink(node));
    }
  };

  const getNodeLabel = node => {
    if (node.kind === 'algorithm') {
      return t(
        `${CATEGORY_CONFIG[node.category].i18nPrefix}.${node.algorithmKey}`
      );
    }
    if (node.kind === 'lesson') return t('learn.nodes.bigO');
    return t(`learn.nodes.${NODE_COPY[node.id].label}`);
  };

  const getNodeIcon = node => {
    if (node.kind === 'algorithm') return CATEGORY_CONFIG[node.category].icon;
    if (node.kind === 'lesson') return BookOpen;
    return NODE_COPY[node.id].icon;
  };

  const offPathLink = category => {
    const onPath = new Set(
      COMPLETABLE_NODES.filter(n => n.category === category).map(
        n => n.algorithmKey
      )
    );
    const offPath = CATEGORY_CONFIG[category].algorithmKeys.filter(
      key => !onPath.has(key)
    );
    return {
      count: offPath.length,
      to: getNodeAppLink({ category, algorithmKey: offPath[0] }),
    };
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col overflow-x-hidden">
      <Header />

      <main className="flex-1 px-4 pb-24">
        <section className="mx-auto max-w-2xl pt-12 pb-10 text-center sm:pt-16">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-theme-primary-light px-3 py-1 text-sm font-semibold text-theme-primary dark:text-white">
            <Path size={16} weight="bold" aria-hidden="true" />
            {t('learn.hero.eyebrow')}
          </p>
          <h1 className="landing-h1 text-text-primary mb-4">
            {t('learn.hero.title')}
          </h1>
          <p className="landing-body text-text-secondary mx-auto max-w-xl">
            {t('learn.hero.subtitle')}
          </p>

          {isAuthenticated ? (
            <div className="mx-auto mt-8 max-w-sm">
              <p className="mb-2 text-sm font-semibold text-text-primary">
                {t('learn.progress', { done: doneCount, total: totalCount })}
              </p>
              <div
                className="h-3 overflow-hidden rounded-full bg-surface-elevated"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={totalCount}
                aria-valuenow={doneCount}
                aria-label={t('learn.progress', {
                  done: doneCount,
                  total: totalCount,
                })}
              >
                <motion.div
                  className="h-full rounded-full bg-(--color-success)"
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{ width: `${(doneCount / totalCount) * 100}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>
          ) : (
            !isAuthLoading && (
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-(--color-border-strong) bg-surface p-5 text-start shadow-sm">
                <p className="font-bold text-text-primary">
                  {t('learn.signedOut.title')}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {t('learn.signedOut.body')}
                </p>
                <button
                  type="button"
                  onClick={openSignIn}
                  className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-theme-primary-consistent px-5 font-semibold text-white shadow-[0_4px_0_var(--color-primary-hover)] transition-transform active:translate-y-[3px] active:shadow-none cursor-pointer"
                >
                  <GoogleLogo size={18} weight="bold" aria-hidden="true" />
                  {t('learn.signedOut.cta')}
                </button>
              </div>
            )
          )}
        </section>

        <div className="mx-auto flex max-w-xl flex-col gap-14">
          {LEARNING_UNITS.map((unit, unitIndex) => {
            const isComingNext = unit.key === 'comingNext';
            const unitCompletable = unit.nodes.filter(
              n => n.kind === 'algorithm' || n.kind === 'lesson'
            );
            const unitDone = unitCompletable.filter(n =>
              completed.has(n.id)
            ).length;
            const UnitIcon = isComingNext
              ? Sparkle
              : getNodeIcon(unit.nodes.find(n => n.kind === 'algorithm'));
            const more = unit.moreCategory
              ? offPathLink(unit.moreCategory)
              : null;

            return (
              <section
                key={unit.key}
                aria-labelledby={`unit-${unit.key}`}
                className="relative"
                style={accentStyle(unitIndex)}
              >
                <header
                  className="sticky top-3 z-10 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 text-white shadow-lg"
                  style={{
                    backgroundColor: isComingNext
                      ? '#475569'
                      : 'var(--node-fill)',
                    boxShadow: `0 5px 0 ${
                      isComingNext ? '#1e293b' : 'var(--node-edge)'
                    }`,
                  }}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold opacity-90">
                      {isComingNext
                        ? t('learn.states.soon')
                        : t('learn.unitLabel', { number: unitIndex + 1 })}
                      {!isComingNext && isAuthenticated && (
                        <span className="ms-2 tabular-nums">
                          ·{' '}
                          {t('learn.unitProgress', {
                            done: unitDone,
                            total: unitCompletable.length,
                          })}
                        </span>
                      )}
                    </p>
                    <h2
                      id={`unit-${unit.key}`}
                      className="text-xl font-bold leading-tight"
                    >
                      {t(`learn.units.${unit.key}.title`)}
                    </h2>
                  </div>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-white/30 bg-white/10">
                    <UnitIcon size={26} weight="bold" aria-hidden="true" />
                  </span>
                </header>

                <p className="mt-4 px-1 text-center text-text-secondary">
                  {t(`learn.units.${unit.key}.description`)}
                </p>
                {i18n.exists(`learn.units.${unit.key}.dataStructure`) && (
                  <p className="mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full bg-surface-elevated px-3 py-1 text-xs font-medium text-text-secondary">
                    <Cube size={14} weight="bold" aria-hidden="true" />
                    {t(`learn.units.${unit.key}.dataStructure`)}
                  </p>
                )}

                <div className="relative mt-10">
                  {!isComingNext && (
                    <motion.span
                      aria-hidden="true"
                      // The path swings toward the end side first, so the decoration sits at the start.
                      className="pointer-events-none absolute top-16 start-0 hidden sm:block"
                      style={{ color: 'var(--node-fill)', opacity: 0.16 }}
                      animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      <UnitIcon size={120} weight="duotone" />
                    </motion.span>
                  )}
                  <ol className="flex flex-col items-center gap-8">
                    {unit.nodes.map((node, i) => (
                      <PathNode
                        key={node.id}
                        label={getNodeLabel(node)}
                        state={getState(node)}
                        icon={getNodeIcon(node)}
                        offset={isComingNext ? 0 : getPathOffset(i, isRtl)}
                        locked={isLocked(node)}
                        hint={
                          NODE_COPY[node.id]
                            ? t(`learn.nodes.${NODE_COPY[node.id].label}Hint`)
                            : undefined
                        }
                        reduceMotion={reduceMotion}
                        onClick={() => handleNodeClick(node)}
                      />
                    ))}
                  </ol>
                </div>

                {more && more.count > 0 && (
                  <p className="mt-8 text-center">
                    <Link
                      to={more.to}
                      className="text-sm font-semibold text-theme-primary hover:underline"
                    >
                      {t('learn.moreInApp', { count: more.count })}
                    </Link>
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </main>

      <Footer />

      <BigOLesson
        isOpen={isBigOOpen}
        onClose={() => setIsBigOOpen(false)}
        onComplete={() => markComplete(BIG_O_LESSON_ID)}
        isSignedIn={isAuthenticated}
      />
      <SignInPromptModal
        feature={gatedFeature}
        isOpen={gatedFeature !== null}
        onClose={() => setGatedFeature(null)}
      />
    </div>
  );
}

export default LearnPage;
