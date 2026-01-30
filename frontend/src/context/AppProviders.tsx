import React from 'react';
import { AuthProvider } from './AuthContext';
import { ErrorProvider } from './ErrorContext';
import { LoadingProvider } from './LoadingContext';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../theme';

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorProvider>
        <LoadingProvider>
          <AuthProvider>
            <Router>{children}</Router>
          </AuthProvider>
        </LoadingProvider>
      </ErrorProvider>
    </ThemeProvider>
  );
};