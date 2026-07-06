import { Title, Group, Button, Box, ActionIcon, Skeleton, SimpleGrid } from '@mantine/core';
import { IconArrowRight, IconChevronRight, IconChevronLeft, IconArrowDown } from '@tabler/icons-react';
import { TourCard } from './TourCard';
import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface Tour {
    id: number | string;
    title: string;
    location: string;
    price: number;
    imageURLs?: string[];
    comments?: any[];
    mainOrganizer?: {
        id: string;
        name: string;
        profilePictureUrl?: string;
    };
    category?: number | string;
}

interface TourSectionProps {
    title: string;
    tours: Tour[];
    actionLabel?: string;
}

export function TourSection({ title, tours, actionLabel }: TourSectionProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const { t } = useTranslation();
    const [showLeft, setShowLeft] = useState(false);
    const [showRight, setShowRight] = useState(false);
    const [loading] = useState(false);
    const [expanded, setExpanded] = useState(false); // Yeni state

    const handleScroll = () => {
        if (!scrollRef.current || expanded) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setShowLeft(scrollLeft > 0);
        setShowRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
    };

    useEffect(() => {
        if (!loading && !expanded) {
            handleScroll();
            window.addEventListener('resize', handleScroll);
            return () => window.removeEventListener('resize', handleScroll);
        }
    }, [tours, loading, expanded]);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const clientWidth = scrollRef.current.clientWidth;
            const scrollAmount = direction === 'left' ? -clientWidth / 1.5 : clientWidth / 1.5;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    if (!loading && tours.length === 0) return null;

    // Çeviri eşleştirmesi (Backend'den gelen Türkçe değerleri i18n anahtarlarıyla değiştir)
    const getTranslatedTitle = (backendTitle: string) => {
        if (backendTitle.includes('Popüler')) return t('tour.popular', 'Yakınınızdaki Turlar: Popüler');
        if (backendTitle.includes('Fırsat')) return t('tour.deals', 'Fırsat Turları: Avantajlı Seçenekler');
        if (backendTitle.includes('Son Dakika')) return t('tour.lastMinute', 'Son Dakika: Yaklaşan Turlar');
        return backendTitle;
    };

    const displayTitle = getTranslatedTitle(title);

    const getTranslatedActionLabel = (backendAction?: string) => {
        if (!backendAction) return undefined;
        if (backendAction === "Tümünü Gör") return t('tour.viewAll', 'Tümünü Gör');
        if (backendAction === "Fırsatları İncele") return t('tour.viewDeals', 'Fırsatları İncele');
        return backendAction;
    };

    const displayActionLabel = getTranslatedActionLabel(actionLabel);

    return (
        <Box mb="xl">
            <Group justify="space-between" align="flex-end" mt="xl" mb="md">
                <Title order={3} size="h5">{displayTitle}</Title>
                {displayActionLabel && tours.length > 4 && (
                    <Button
                        variant="subtle"
                        color="brand"
                        rightSection={expanded ? <IconArrowDown size={14} /> : <IconArrowRight size={14} />}
                        size="xs"
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? t('tour.showLess', 'Daha Az Göster') : displayActionLabel}
                    </Button>
                )}
            </Group>

            <AnimatePresence mode="wait">
                {expanded ? (
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg" pb="xs">
                            {tours.map((tur, index) => (
                                <motion.div
                                    key={`grid-${tur.id}`}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.2, delay: index * 0.05 }}
                                >
                                    <Box h={320}>
                                        <TourCard {...tur} />
                                    </Box>
                                </motion.div>
                            ))}
                        </SimpleGrid>
                    </motion.div>
                ) : (
                    <motion.div
                        key="carousel"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        style={{ position: 'relative', paddingBottom: '10px' }}
                    >
                        {showLeft && (
                            <ActionIcon
                                variant="default"
                                size="lg"
                                radius="xl"
                                style={{ position: 'absolute', left: -15, top: '40%', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                                onClick={() => scroll('left')}
                            >
                                <IconChevronLeft size={20} />
                            </ActionIcon>
                        )}

                        <div
                            ref={scrollRef}
                            onScroll={handleScroll}
                            style={{
                                display: 'flex',
                                overflowX: 'auto',
                                gap: '16px',
                                paddingBottom: '20px',
                                scrollSnapType: 'x mandatory',
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none'
                            }}
                        >
                            <style>{`div::-webkit-scrollbar { display: none; }`}</style>
                            {loading ? (
                                Array(5).fill(0).map((_, index) => (
                                    <Box key={`skeleton-${index}`} w={{ base: 180, sm: 280 }} h={320} style={{ flexShrink: 0 }}>
                                        <Skeleton height="100%" radius="md" />
                                    </Box>
                                ))
                            ) : (
                                tours.map((tur, index) => (
                                    <motion.div
                                        key={`carousel-${tur.id}`}
                                        initial={{ opacity: 0, x: 20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true, margin: "-50px" }}
                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                        style={{ flexShrink: 0, scrollSnapAlign: 'start' }}
                                    >
                                        <Box w={{ base: 180, sm: 280 }} h={320}>
                                            <TourCard {...tur} />
                                        </Box>
                                    </motion.div>
                                ))
                            )}
                        </div>

                        {showRight && (
                            <ActionIcon
                                variant="default"
                                size="lg"
                                radius="xl"
                                style={{ position: 'absolute', right: -15, top: '40%', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                                onClick={() => scroll('right')}
                            >
                                <IconChevronRight size={20} />
                            </ActionIcon>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </Box>
    );
}
