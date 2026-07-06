import { SimpleGrid, Card, Group, Text } from '@mantine/core';
import { IconBriefcase, IconUsers, IconWallet } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

interface DashboardStatsProps {
    tours: any[];
}

export function DashboardStats({ tours }: DashboardStatsProps) {
    const { t } = useTranslation();
    // Dinamik istatistikler hesapla
    const totalCapacity = tours.reduce((sum, t) => sum + (t.capacity || 0), 0);
    const totalRevenue = tours.reduce((sum, t) => sum + ((t.bookedCount || 0) * (t.price || 0)), 0);

    return (
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg" mb="xl">
            <Card withBorder radius="md" padding="xl" shadow="sm">
                <Group justify="space-between">
                    <div>
                        <Text c="dimmed" tt="uppercase" fw={700} size="xs">{t('dashboard.activeTours', 'Aktif Turlarım')}</Text>
                        <Text fw={700} size="xl">{tours.length}</Text>
                    </div>
                    <IconBriefcase size={32} color="var(--mantine-color-blue-6)" opacity={0.5} />
                </Group>
            </Card>
            <Card withBorder radius="md" padding="xl" shadow="sm">
                <Group justify="space-between">
                    <div>
                        <Text c="dimmed" tt="uppercase" fw={700} size="xs">{t('dashboard.totalCapacity', 'Toplam Kapasite')}</Text>
                        <Text fw={700} size="xl">{t('profile.peopleCount', { count: totalCapacity, defaultValue: `${totalCapacity} Kişi` })}</Text>
                    </div>
                    <IconUsers size={32} color="var(--mantine-color-brand-6)" opacity={0.5} />
                </Group>
            </Card>
            <Card withBorder radius="md" padding="xl" shadow="sm">
                <Group justify="space-between">
                    <div>
                        <Text c="dimmed" tt="uppercase" fw={700} size="xs">{t('dashboard.estimatedRevenue', 'Tahmini Gelir')}</Text>
                        <Text fw={700} size="xl">₺{totalRevenue.toLocaleString('tr-TR')}</Text>
                    </div>
                    <IconWallet size={32} color="var(--mantine-color-teal-6)" opacity={0.5} />
                </Group>
            </Card>
        </SimpleGrid>
    );
}
