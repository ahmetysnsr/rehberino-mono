import { Menu, UnstyledButton, Avatar, Text, Button } from '@mantine/core';
import { IconUser, IconBriefcase, IconLogout } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';

export function UserMenu() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { role, userName, logout, profilePictureUrl, userId } = useAuth();
    const isGuide = role === 'guide';

    if (!userName) {
        return (
            <Button variant="light" color="brand" radius="md" onClick={() => navigate('/login')}>
                {t('nav.login')}
            </Button>
        );
    }

    return (
        <Menu shadow="md" width={200} trigger="hover" openDelay={100} closeDelay={400}>
            <Menu.Target>
                <UnstyledButton style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <Avatar src={profilePictureUrl || undefined} color="brand" radius="xl" size="sm">
                        {!profilePictureUrl && <IconUser size={16} />}
                    </Avatar>
                    <Text size="sm" fw={600} visibleFrom="sm">{userName}</Text>
                </UnstyledButton>
            </Menu.Target>

            <Menu.Dropdown>
                <Menu.Item leftSection={<IconUser size={14} />} onClick={() => navigate(isGuide ? `/guide/${userId}` : '/profile')}>
                    {t('nav.profile')}
                </Menu.Item>
                {isGuide && (
                    <Menu.Item leftSection={<IconBriefcase size={14} />} onClick={() => navigate('/guide-dashboard')}>
                        {t('nav.dashboard')}
                    </Menu.Item>
                )}
                <Menu.Divider />
                <Menu.Item color="red" leftSection={<IconLogout size={14} />} onClick={() => { logout(); navigate('/login'); }}>
                    {t('auth.logout')}
                </Menu.Item>
            </Menu.Dropdown>
        </Menu>
    );
}
