/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { resolveStepDescription } from '../utils/resolveStepDescription.js';

/** A step description or badge text as the UI shows it, in the current language. */
export const stepText = (value, lng) => resolveStepDescription(value, lng);
