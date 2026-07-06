import { AppShell, ActionIcon, useMantineColorScheme, Affix, Transition, Box, Container, Paper, Anchor } from '@mantine/core';
import { IconArrowUp } from '@tabler/icons-react';
import { ReactNode } from 'react';
import { useMediaQuery, useWindowScroll } from '@mantine/hooks';
import { Header } from './layout/Header';
import { MobileFooter } from './layout/MobileFooter';
import { DesktopFooter } from './DesktopFooter';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Auth context eklendi
import { useTranslation } from 'react-i18next';

export function Layout({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const isMobile = useMediaQuery('(max-width: 768px)');
    const [scroll, scrollTo] = useWindowScroll();
    const location = useLocation();

    // AuthContext üzerinden kullanıcının giriş durumunu ve onayını kontrol ediyoruz
    const { userId, isVerified, loading } = useAuth();

    // Bypass main layout elements (header, footer) for verification page
    if (location.pathname === '/verify-page') {
        return <>{children}</>;
    }


    return (
        <AppShell header={{ height: 60 }} footer={{ height: 65, collapsed: !isMobile }}>
            <AppShell.Header>
                <Header />
            </AppShell.Header>

            <AppShell.Main>
                <Container size="xl" py="md" style={{ minHeight: 'calc(100vh - 125px)' }}>

                    {/* Giriş yapmış ama onaylanmamış kullanıcılar için özel hatırlatma kutusu */}
                    {!loading && userId !== null && !isVerified && (
                        <Box mb="md">
                            <Paper p="md" radius="md" bg="orange" style={{ textAlign: 'center' }}>
                                <Anchor
                                    component={Link}
                                    to="/verify-page"
                                    c="white"
                                    fw={700}
                                    td="underline"
                                >
                                    {t('auth.notVerifiedReminder', 'Hesabınız henüz onaylanmadı! Sistemi tam yetkiyle kullanabilmek için lütfen buraya tıklayarak hesabınızı onaylayın.')}
                                </Anchor>
                            </Paper>
                        </Box>
                    )}

                    {children}
                </Container>
                <Box visibleFrom="sm" mt={80}>
                    <DesktopFooter />
                </Box>
            </AppShell.Main>

            <AppShell.Footer style={{ borderTop: '1px solid var(--mantine-color-default-border)', background: 'var(--mantine-color-body)' }} hiddenFrom="sm">
                <MobileFooter />
            </AppShell.Footer>

            <Affix position={{ bottom: isMobile ? 80 : 20, right: 20 }}>
                <Transition transition="slide-up" mounted={scroll.y > 300}>
                    {(transitionStyles) => (
                        <ActionIcon
                            color="brand"
                            size="xl"
                            radius="xl"
                            variant="filled"
                            style={{ ...transitionStyles, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                            onClick={() => scrollTo({ y: 0 })}
                        >
                            <IconArrowUp size={24} />
                        </ActionIcon>
                    )}
                </Transition>
            </Affix>
        </AppShell>
    );
}
