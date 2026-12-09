/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { ANIMATION_SPEEDS } from '../../constants';

/** Enough bars to read as a real sort without crowding the hero stage. */
export const HERO_DEMO_SIZE = 5;

/** Same delay as in-app autoplay "Fast" speed. */
export const HERO_STEP_MS = ANIMATION_SPEEDS.FAST;

/** Bars at the lg breakpoint, where the demo column has room for a longer sort. */
export const HERO_DEMO_SIZE_LG = 8;

/** Pause on the sorted state before the demo shuffles and runs again. */
export const HERO_LOOP_PAUSE_MS = 2500;
