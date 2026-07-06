import { Drawer, Stack, Box, Text, Select, RangeSlider, Group, Button } from '@mantine/core';
import { useTranslation } from 'react-i18next';

interface TourFilterMenuProps {
    opened: boolean;
    onClose: () => void;
    location: string;
    setLocation: (val: string) => void;
    priceRange: [number, number];
    setPriceRange: (val: [number, number]) => void;
    minRating: number | string;
    setMinRating: (val: number | string) => void;
    onApply: () => void;
    onClear: () => void;
}

export function TourFilterMenu({ 
    opened, 
    onClose, 
    location, 
    setLocation, 
    priceRange, 
    setPriceRange, 
    minRating, 
    setMinRating, 
    onApply, 
    onClear 
}: TourFilterMenuProps) {
    const { t } = useTranslation();

    return (
        <Drawer 
            opened={opened} 
            onClose={onClose} 
            title={<Text fw={700} size="lg">{t('home.filters', 'Filtreler')}</Text>}
            position="right"
            padding="md"
        >
            <Stack gap="xl">
                <Box>
                    <Text size="sm" fw={600} mb="xs">{t('tour.location', 'Konum')}</Text>
                    <Select 
                        placeholder={t('home.whereTo', 'Nereye?')}
                        data={['İstanbul', 'Antalya', 'Kapadokya', 'İzmir', 'Muğla', 'Fethiye']}
                        searchable
                        clearable
                        value={location}
                        onChange={(val) => setLocation(val || '')}
                    />
                </Box>

                <Box>
                    <Text size="sm" fw={600} mb="lg">{t('tour.priceRange', 'Fiyat Aralığı')}</Text>
                    <RangeSlider 
                        min={0} 
                        max={10000} 
                        step={100} 
                        label={(value) => `₺${value}`}
                        value={priceRange}
                        onChange={setPriceRange}
                        color="brand"
                        marks={[
                            { value: 0, label: '0' },
                            { value: 5000, label: '5000' },
                            { value: 10000, label: '10000+' },
                        ]}
                    />
                </Box>

                <Box mt="md">
                    <Text size="sm" fw={600} mb="xs">{t('tour.minRating', 'Minimum Puan')}</Text>
                    <Select 
                        data={[
                            { value: '0', label: t('home.anyRating', 'Tümü') },
                            { value: '3', label: '3+ ★' },
                            { value: '4', label: '4+ ★' },
                            { value: '4.5', label: '4.5+ ★' },
                        ]}
                        value={minRating.toString()}
                        onChange={(val) => setMinRating(val || 0)}
                    />
                </Box>

                <Group grow mt="xl">
                    <Button variant="light" color="gray" onClick={onClear}>{t('home.clearFilters', 'Temizle')}</Button>
                    <Button color="brand" onClick={onApply}>{t('home.applyFilters', 'Uygula')}</Button>
                </Group>
            </Stack>
        </Drawer>
    );
}
