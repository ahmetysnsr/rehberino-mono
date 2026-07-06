import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider, createTheme } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
import { Notifications } from '@mantine/notifications';
import './custom.css';
import './i18n';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { theme } from './theme.ts';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000, // 5 minutes
        },
    },
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <MantineProvider defaultColorScheme="auto" theme={theme}>
                <Notifications position="bottom-right" zIndex={2000} />
                <AuthProvider>
                    <App />
                </AuthProvider>
            </MantineProvider>
        </QueryClientProvider>
    </StrictMode>
);
