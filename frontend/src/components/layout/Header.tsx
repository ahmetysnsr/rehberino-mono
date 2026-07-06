import { Group, Title, Container, Box, TextInput, ActionIcon } from '@mantine/core';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguagePicker } from './LanguagePicker';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';
import { NotificationMenu } from './NotificationMenu';
import { useAuth } from '../../contexts/AuthContext';
import { useWindowScroll } from '@mantine/hooks';
import { useSearchStore } from '../../store/useSearchStore';
import { IconSearch, IconAdjustmentsHorizontal } from '@tabler/icons-react';

export function Header() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { userName } = useAuth();
    const [scroll] = useWindowScroll();
    const { searchQuery, setSearchQuery, setFilterOpen } = useSearchStore();

    const showStickySearch = location.pathname === '/' && scroll.y > 250;

    return (
        <Container size="xl" h="100%" px={0}>
            <Group h="100%" px="md" align="center" style={{ position: 'relative' }} justify="space-between">
                
                {/* Logo */}
                <Box className={showStickySearch ? 'hide-logo-mobile' : ''}>
                    <Group gap="xs" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
                          <defs>
                            <linearGradient id="header-pin-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stop-color="#FF6B6B" />
                              <stop offset="100%" stop-color="#9C36B5" />
                            </linearGradient>
                          </defs>
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="url(#header-pin-gradient)"/>
                        </svg>
                        <Title 
                            order={3} 
                            className="text-gradient"
                            style={{ 
                                fontWeight: 800
                            }} 
                        >
                            Rehberino
                        </Title>
                    </Group>
                </Box>
 
                {/* Sticky Search Bar in place of NavLinks */}
                {showStickySearch && (
                    <Group className="header-search-container" gap="xs" wrap="nowrap">
                        <TextInput
                            placeholder={t('home.searchPlaceholder') || "Nereyi keşfetmek istersiniz?"}
                            size="xs"
                            radius="xl"
                            style={{ flex: 1 }}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.currentTarget.value)}
                            leftSection={<IconSearch size={14} stroke={1.5} />}
                        />
                        <ActionIcon size={30} variant="filled" color="brand" radius="xl" onClick={() => setFilterOpen(true)}>
                            <IconAdjustmentsHorizontal size={16} color="white" />
                        </ActionIcon>
                    </Group>
                )}
 
                {/* Action Items */}
                <Group gap="xs">
                    <Box className={showStickySearch ? 'hide-actions-mobile' : ''}>
                        <ThemeToggle />
                    </Box>
                    <Box className={showStickySearch ? 'hide-actions-mobile' : ''}>
                        <LanguagePicker />
                    </Box>

                    {userName && (
                        <Box className={showStickySearch ? 'hide-actions-mobile' : ''}>
                            <NotificationMenu />
                        </Box>
                    )}

                    {/* User Menu */}
                    <Box className={showStickySearch ? 'hide-actions-mobile' : ''}>
                        <UserMenu />
                    </Box>
                </Group>
            </Group>
        </Container>
    );
}
