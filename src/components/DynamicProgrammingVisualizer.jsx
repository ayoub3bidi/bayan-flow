/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useTranslation } from 'react-i18next';
import GraphAlgorithmMatrixVisualizer from './GraphAlgorithmMatrixVisualizer';

const LEGEND_STATES = ['current', 'dependency', 'updated', 'path'];

/** DP table view: the shared matrix renderer with DP labels and a legend. */
function DynamicProgrammingVisualizer(props) {
  const { t } = useTranslation();
  return (
    <GraphAlgorithmMatrixVisualizer
      {...props}
      complexityDataset="dynamicProgramming"
      cornerLabel="i"
      ariaLabel={t('visualization.dpTable')}
      legendItems={LEGEND_STATES.map(state => ({
        state,
        label: t(`legend.dynamicProgramming.${state}`),
      }))}
    />
  );
}

export default DynamicProgrammingVisualizer;
