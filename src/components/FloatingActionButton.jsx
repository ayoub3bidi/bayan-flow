/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getChromeTransition, HOVER_SPRING } from '../motion/chromeMotion';
import { useIsBelowLg } from '../hooks/useIsBelowLg';

/**
 * @param {Object} props
 * @param {Function} props.onClick - Click handler
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {string} props.className - Additional CSS classes
 */
function FloatingActionButton({
  onClick,
  disabled = false,
  className = '',
  isGated = false,
}) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const reduceMotion = useReducedMotion();
  const isMobile = useIsBelowLg();

  const enterTransition = getChromeTransition(reduceMotion);

  // Phones get these buttons in the control bar instead.
  if (isMobile) return null;

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`
          flex
          fixed ${isRTL ? 'left-0' : 'right-0'} top-1/2 -translate-y-1/2 z-50
          h-32 w-14 bg-blue-600 hover:bg-blue-700 
          disabled:bg-disabled-bg disabled:cursor-not-allowed
          text-white ${isRTL ? 'rounded-r-xl' : 'rounded-l-xl'} shadow-lg hover:shadow-xl
          flex-col items-center justify-center gap-2
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          ${isGated ? 'opacity-60 hover:opacity-80' : ''}
          ${className}
        `}
      initial={reduceMotion ? false : { x: isRTL ? -48 : 48 }}
      animate={{ x: 0, opacity: isGated ? 0.6 : 1 }}
      exit={reduceMotion ? { opacity: 0 } : { x: isRTL ? -48 : 48 }}
      whileHover={
        disabled
          ? {}
          : {
              x: isRTL ? 4 : -4,
              ...(isGated ? { opacity: 0.8 } : {}),
              transition: HOVER_SPRING,
            }
      }
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      transition={enterTransition}
      aria-label={t('visualization.viewPythonCode')}
      title={t('visualization.viewPythonCode')}
    >
      <span className="font-medium writing-mode-vertical transform rotate-360">
        {t('visualization.codeLabel')}
      </span>
    </motion.button>
  );
}

export default FloatingActionButton;
