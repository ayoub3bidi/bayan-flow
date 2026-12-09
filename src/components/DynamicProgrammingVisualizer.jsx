/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useTranslation } from 'react-i18next';
import GraphAlgorithmMatrixVisualizer from './GraphAlgorithmMatrixVisualizer';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { WRAP_COLUMNS, wrapTableRow } from '../utils/dpTableLayout.js';

const LEGEND_STATES = ['current', 'dependency', 'updated', 'path'];
const NARROW_VIEWPORT = Object.freeze({ width: 400, height: 360 });
/** DP table view: the shared matrix renderer with DP labels and a legend. */
function DynamicProgrammingVisualizer({ matrix, ...props }) {
  const { t } = useTranslation();
  const isNarrow = useMediaQuery('(max-width: 639px)');
  // 1D tables and the LIS strip (array + dp row) wrap; 2D tables have ≥ 4 rows.
  const wrap =
    isNarrow &&
    matrix?.cells?.length <= 2 &&
    matrix.cells[0].length > WRAP_COLUMNS;

  return (
    <GraphAlgorithmMatrixVisualizer
      {...props}
      matrix={wrap ? wrapTableRow(matrix) : matrix}
      // 2D tables (LCS) on phones: the default landscape viewBox shrinks the text to ~5px.
      viewport={
        wrap || (isNarrow && matrix?.cells?.length > 1)
          ? NARROW_VIEWPORT
          : undefined
      }
      complexityDataset="dynamicProgramming"
      cornerLabel={wrap ? '' : (matrix?.cornerLabel ?? 'i')}
      ariaLabel={t('visualization.dpTable')}
      legendItems={LEGEND_STATES.map(state => ({
        state,
        label: t(`legend.dynamicProgramming.${state}`),
      }))}
    />
  );
}

export default DynamicProgrammingVisualizer;
