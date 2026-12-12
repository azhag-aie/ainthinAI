'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from './ui/Toast';
import { I18nProvider } from '../i18n';
import { ThemeProvider } from '../theme';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>{children}</ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
