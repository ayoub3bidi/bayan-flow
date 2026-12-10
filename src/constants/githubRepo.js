/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */
import { version } from '../../package.json';

export const GITHUB_REPO_OWNER = 'ayoub3bidi';
export const GITHUB_REPO_NAME = 'bayan-flow';
export const GITHUB_REPO_FULL_NAME = `${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO_FULL_NAME}`;

/** Fallback when GitHub releases API has no tag; read from package.json so it never lags a release. */
export const GITHUB_REPO_PACKAGE_VERSION = version;
