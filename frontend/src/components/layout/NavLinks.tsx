import { Group, UnstyledButton } from '@mantine/core';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';

export function NavLinks() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { role } = useAuth();
    const isGuide = role === 'guide';

    const getClassName = (path: string) => {
        const isActive = location.pathname === path;
        return `nav-link${isActive ? ' active' : ''}`;
    };

    return (
        <Group visibleFrom="sm" gap="xl" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
            <UnstyledButton 
                onClick={() => navigate('/')} 
                className={getClassName('/')}
            >
                {t('nav.tours')}
            </UnstyledButton>
            <UnstyledButton 
                onClick={() => navigate('/about')} 
                className={getClassName('/about')}
            >
                {t('nav.about')}
            </UnstyledButton>
            {isGuide && (
                <UnstyledButton 
                    onClick={() => navigate('/guide-dashboard')} 
                    className={getClassName('/guide-dashboard')}
                >
                    {t('nav.dashboard')}
                </UnstyledButton>
            )}
        </Group>
    );
}
