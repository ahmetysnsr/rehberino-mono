import { Box, Group, Text, Badge, Paper, Button, Stack } from '@mantine/core';
import { Calendar } from '@mantine/dates';
import { useState } from 'react';
import { IconQrcode } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

interface CalendarViewProps {
    tours: any[];
}

export function CalendarView({ tours }: CalendarViewProps) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<Date | null>(new Date());

    // Seçilen tarihteki turları filtrele
    const getToursForDate = (date: Date | null) => {
        if (!date || !tours.length) return [];
        return tours.filter(tour => {
            const start = new Date(tour.startDate);
            const end = tour.endDate ? new Date(tour.endDate) : start;
            // Tarih tur aralığında mı?
            const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
            const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
            return d >= s && d <= e;
        });
    };

    const toursForSelected = getToursForDate(selected);

    // Takvimde tur olan günleri işaretle
    const tourDates = new Set<string>();
    tours.forEach(tour => {
        const start = new Date(tour.startDate);
        const end = tour.endDate ? new Date(tour.endDate) : start;
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            tourDates.add(new Date(d).toDateString());
        }
    });

    return (
        <Group align="flex-start" gap="xl">
            <Paper withBorder p="md" radius="md" shadow="sm">
                <Calendar 
                    getDayProps={(date) => {
                        const isSelected = !!(selected && date && new Date(selected).toDateString() === new Date(date).toDateString());
                        const hasTour = tourDates.has(new Date(date).toDateString());
                        return {
                            selected: isSelected,
                            onClick: () => setSelected(date ? new Date(date) : null),
                            style: hasTour && !isSelected ? { 
                                backgroundColor: 'var(--mantine-color-brand-1)',
                                borderRadius: '50%',
                            } : undefined,
                        };
                    }}
                />
            </Paper>
            <Box style={{ flex: 1, minWidth: 250 }}>
                <Text fw={700} mb="md" size="lg">
                    {selected ? selected.toLocaleDateString(t('tour.locale', 'tr-TR'), { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) : t('dashboard.selectDate', 'Tarih Seçin')}{t('dashboard.schedule', ' Programı')}
                </Text>
                
                {toursForSelected.length > 0 ? (
                    <Stack gap="md">
                        {toursForSelected.map((tour: any) => (
                            <Paper key={tour.id} withBorder p="md" radius="md" shadow="sm" style={{ borderLeft: '4px solid var(--mantine-color-brand-6)' }}>
                                <Group justify="space-between" mb="sm">
                                    <div>
                                        <Text fw={600}>{tour.title}</Text>
                                        <Text size="sm" c="dimmed">{tour.location}</Text>
                                    </div>
                                    <Badge color="teal" variant="light">{t('dashboard.full', { booked: tour.bookedCount || 0, capacity: tour.capacity, defaultValue: `${tour.bookedCount || 0}/${tour.capacity} Dolu` })}</Badge>
                                </Group>
                                <Group justify="space-between" align="center" mt="md" pt="md" style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}>
                                    <Text size="sm" c="dimmed">{t('dashboard.pricePerPerson', { price: tour.price, defaultValue: `₺${tour.price} / kişi` })}</Text>
                                    <Button size="compact-sm" color="brand" leftSection={<IconQrcode size={14} />}>{t('dashboard.checkin', 'Yoklama (Check-in)')}</Button>
                                </Group>
                            </Paper>
                        ))}
                    </Stack>
                ) : (
                    <Text c="dimmed" p="md" style={{ border: '1px dashed var(--mantine-color-default-border)', borderRadius: 8, textAlign: 'center' }}>
                        {t('dashboard.noToursOnDate', 'Bu tarih için planlanmış bir turunuz bulunmamaktadır.')}
                    </Text>
                )}
            </Box>
        </Group>
    );
}
