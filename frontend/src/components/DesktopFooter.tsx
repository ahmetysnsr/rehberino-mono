import { Container, Group, Text, Title, SimpleGrid, Stack, Anchor } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function DesktopFooter() {
    const { t } = useTranslation();

    return (
        <div style={{ borderTop: '1px solid var(--mantine-color-default-border)', backgroundColor: 'var(--mantine-color-body)' }}>
            <Container size="xl" py="xl" mt="xl">
                <Group justify="space-between" align="flex-start" pb="xl">
                    <Stack gap="xs" maw={300}>
                        <Group gap="xs">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
                              <defs>
                                <linearGradient id="footer-pin-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stop-color="#FF6B6B" />
                                  <stop offset="100%" stop-color="#9C36B5" />
                                </linearGradient>
                              </defs>
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="url(#footer-pin-gradient)"/>
                            </svg>
                            <Title order={3} style={{ background: 'linear-gradient(45deg, #FF6B6B, #9C36B5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800 }}>Rehberino</Title>
                        </Group>
                        <Text size="sm" c="dimmed">{t('footer.description', 'Dünyanın en iyi rehberleriyle, en unutulmaz deneyimleri yaşayın. Seyahatinizin her anını özel kılıyoruz.')}</Text>
                    </Stack>
                    <SimpleGrid cols={2} spacing="xl">
                        <Stack gap="sm">
                            <Text fw={600}>{t('nav.explore', 'Keşfet')}</Text>
                            <Anchor component={Link} to="/" size="sm" c="dimmed">{t('nav.tours', 'Turlar')}</Anchor>
                        </Stack>
                        <Stack gap="sm">
                            <Text fw={600}>{t('footer.company', 'Kurumsal')}</Text>
                            <Anchor component={Link} to="/about" size="sm" c="dimmed">{t('footer.aboutUs', 'Hakkımızda')}</Anchor>
                        </Stack>
                    </SimpleGrid>
                </Group>
                <div style={{ borderTop: '1px solid var(--mantine-color-default-border)', paddingTop: 'var(--mantine-spacing-md)' }}>
                    <Group justify="space-between">
                        <Text size="sm" c="dimmed">© 2026 Rehberino. {t('footer.allRightsReserved')}</Text>
                    </Group>
                </div>
            </Container>
        </div>
    );
}
