/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/noto-naskh-arabic/wght.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import './index.css';
import i18n, { i18nReady } from './i18n';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import { AuthProvider } from './contexts/AuthProvider.jsx';
import { ConsentProvider } from './contexts/ConsentContext.jsx';
import { initRTL } from './utils/rtlManager';
import AppShell from './AppShell.jsx';

// Not a top-level await: that would force the bundler to split every shared module out of the entry chunk.
i18nReady.then(() => {
  initRTL(i18n);

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ThemeProvider>
        <AuthProvider>
          <ConsentProvider>
            <AppShell />
          </ConsentProvider>
        </AuthProvider>
      </ThemeProvider>
    </StrictMode>
  );
});
