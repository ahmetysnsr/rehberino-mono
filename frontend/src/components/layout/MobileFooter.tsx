import { Group, Text, UnstyledButton, rem, Container } from '@mantine/core';
import { IconUser, IconHome, IconBriefcase } from '@tabler/icons-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';

export function MobileFooter() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { role, userId } = useAuth();
    const isGuide = role === 'guide';

    const getLinkStyle = (path: string) => {
        const isActive = location.pathname === path;
        return {
            display: 'flex',
            flexDirection: 'column' as const,
            alignItems: 'center',
            color: isActive ? 'var(--mantine-color-brand-6)' : 'var(--mantine-color-dimmed)',
            cursor: 'pointer'
        };
    };

    return (
        <Container size="xl" h="100%" px={0}>
            <Group h="100%" justify="space-around" align="center" px="xs">
                <UnstyledButton onClick={() => navigate('/')} style={getLinkStyle('/')}>
                    <IconHome size={rem(24)} />
                    <Text size="xs" fw={location.pathname === '/' ? 600 : 500} mt={4}>{t('nav.home')}</Text>
                </UnstyledButton>
                {isGuide && (
                    <UnstyledButton onClick={() => navigate('/guide-dashboard')} style={getLinkStyle('/guide-dashboard')}>
                        <IconBriefcase size={rem(24)} />
                        <Text size="xs" fw={location.pathname === '/guide-dashboard' ? 600 : 500} mt={4}>{t('nav.dashboard', 'Yönetim Paneli')}</Text>
                    </UnstyledButton>
                )}
                <UnstyledButton 
                    onClick={() => navigate(isGuide ? `/guide/${userId}` : '/profile')} 
                    style={getLinkStyle(isGuide ? `/guide/${userId}` : '/profile')}
                >
                    <IconUser size={rem(24)} />
                    <Text size="xs" fw={(location.pathname === '/profile' || (isGuide && location.pathname === `/guide/${userId}`)) ? 600 : 500} mt={4}>{t('nav.profile')}</Text>
                </UnstyledButton>
            </Group>
        </Container>
    );
}
