import React from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { useThemeContext } from '../contexts/ThemeContext';
import { createAppTheme } from '../theme';
import { useTranslation } from 'react-i18next';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { mode } = useThemeContext();
  const { i18n } = useTranslation();
  const theme = createAppTheme(mode, i18n.language);

  return (
    <MuiThemeProvider theme={theme}>
      {children}
    </MuiThemeProvider>
  );
};