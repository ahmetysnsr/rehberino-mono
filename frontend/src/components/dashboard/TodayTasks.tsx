import { Alert, Group, Button, Text, Stack } from '@mantine/core';
import { IconBellRinging, IconCheck } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

interface TodayTasksProps {
    tours: any[];
}

export function TodayTasks({ tours }: TodayTasksProps) {
    const { t } = useTranslation();
    // Bugünkü turları hesapla
    const today = new Date();
    const todayStr = today.toDateString();
    const todayTours = tours.filter(tour => {
        const start = new Date(tour.startDate);
        const end = tour.endDate ? new Date(tour.endDate) : start;
        const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        return d >= s && d <= e;
    });

    // Yaklaşan turları hesapla (önümüzdeki 3 gün)
    const upcomingTours = tours.filter(tour => {
        const start = new Date(tour.startDate);
        const diffDays = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays > 0 && diffDays <= 3;
    });

    if (todayTours.length === 0 && upcomingTours.length === 0) {
        return null; // Gösterilecek görev yoksa hiçbir şey render etme
    }

    return (
        <Alert variant="light" color="orange" title={t('dashboard.focusToday', 'Bugün Neye Odaklanmalısınız?')} icon={<IconBellRinging />} mb="xl" radius="md">
            <Stack gap="xs" mt="sm">
                {todayTours.length > 0 && (
                    <Group justify="space-between" wrap="nowrap">
                        <Text size="sm">{t('dashboard.todayToursDesc', { count: todayTours.length, names: todayTours.map(t => t.title).join(', '), defaultValue: `Bugün ${todayTours.length} turunuz var: ${todayTours.map(t => t.title).join(', ')}` })}</Text>
                        <Button size="xs" color="orange" onClick={() => {
                            notifications.show({ title: t('tour.success', 'Başarılı'), message: t('dashboard.reminderSent', 'Hatırlatma gönderildi.'), color: 'green', icon: <IconCheck size={16} /> });
                        }} style={{ flexShrink: 0 }}>{t('dashboard.sendReminder', 'Hatırlatma Gönder')}</Button>
                    </Group>
                )}
                {upcomingTours.length > 0 && (
                    <Group justify="space-between" wrap="nowrap">
                        <Text size="sm">{t('dashboard.upcomingToursDesc', { count: upcomingTours.length, defaultValue: `Önümüzdeki 3 gün içinde ${upcomingTours.length} turunuz yaklaşıyor.` })}</Text>
                        <Button size="xs" variant="outline" color="orange" style={{ flexShrink: 0 }}>{t('dashboard.viewDetails', 'Detayları Gör')}</Button>
                    </Group>
                )}
            </Stack>
        </Alert>
    );
}
