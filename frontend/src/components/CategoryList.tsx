import { useState, useRef, useEffect } from 'react';
import { Box, ActionIcon, UnstyledButton, Container } from '@mantine/core';
import { IconChevronRight, IconChevronLeft } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const categories = [
    { id: 'all', name: 'categories.all', image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80' },
    { id: 'nature', name: 'categories.nature', image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
    { id: 'history', name: 'categories.history', image: 'https://images.unsplash.com/photo-1585938389612-a552a28d6914?auto=format&fit=crop&w=400&q=80' },
    { id: 'adventure', name: 'categories.adventure', image: 'https://images.unsplash.com/photo-1520208422220-d12a3c588e6c?auto=format&fit=crop&w=400&q=80' },
    { id: 'culture', name: 'categories.culture', image: 'https://ptimages.s3.eu-west-2.amazonaws.com/img/media_photos/history_of_turkey-jpg.webp' },
    { id: 'sea', name: 'categories.sea', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
    { id: 'food', name: 'categories.food', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80' }
];

interface CategoryListProps {
    onSelectCategory?: (categoryId: string) => void;
    activeCategory?: string;
}

export function CategoryList({ onSelectCategory, activeCategory }: CategoryListProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showLeft, setShowLeft] = useState(false);
    const [showRight, setShowRight] = useState(true);
    const { t } = useTranslation();

    const handleScroll = () => {
        if (!scrollRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setShowLeft(scrollLeft > 0);
        setShowRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
    };

    useEffect(() => {
        handleScroll();
        window.addEventListener('resize', handleScroll);
        return () => window.removeEventListener('resize', handleScroll);
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const clientWidth = scrollRef.current.clientWidth;
            const scrollAmount = direction === 'left' ? -clientWidth / 1.5 : clientWidth / 1.5;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <Container fluid style={{ paddingLeft: '2rem', paddingRight: '2rem' }}>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Box style={{ position: 'relative' }} mb="xl">
                {showLeft && (
                    <ActionIcon
                        variant="default"
                        size="md"
                        radius="xl"
                        style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        onClick={() => scroll('left')}
                    >
                        <IconChevronLeft size={18} />
                    </ActionIcon>
                )}

                <div
                    ref={scrollRef}
                    onScroll={handleScroll}
                    style={{
                        display: 'flex',
                        overflowX: 'auto',
                        gap: '12px',
                        padding: '10px 8px',
                        scrollSnapType: 'x mandatory',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                    }}
                >
                    <style>{`div::-webkit-scrollbar { display: none; }`}</style>
                    {categories.map((category) => (
                        <UnstyledButton
                            key={category.id}
                            onClick={() => onSelectCategory && onSelectCategory(category.id)}
                            style={{
                                flexShrink: 0,
                                width: '130px',
                                height: '90px',
                                borderRadius: '16px',
                                backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 100%), url(${category.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                display: 'flex',
                                alignItems: 'flex-end',
                                padding: '12px',
                                color: 'white',
                                fontWeight: 600,
                                fontSize: '14px',
                                boxShadow: activeCategory === category.id ? '0 0 0 3px var(--mantine-color-brand-6)' : '0 4px 10px rgba(0,0,0,0.05)',
                                scrollSnapAlign: 'start',
                                transition: 'all 0.2s ease',
                                transform: activeCategory === category.id ? 'scale(1.05)' : 'scale(1)'
                            }}
                            onMouseEnter={(e) => { if (activeCategory !== category.id) e.currentTarget.style.transform = 'scale(1.05)'; }}
                            onMouseLeave={(e) => { if (activeCategory !== category.id) e.currentTarget.style.transform = 'scale(1)'; }}
                        >
                            {t(category.name)}
                        </UnstyledButton>
                    ))}
                </div>

                {showRight && (
                    <ActionIcon
                        variant="default"
                        size="md"
                        radius="xl"
                        style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        onClick={() => scroll('right')}
                    >
                        <IconChevronRight size={18} />
                    </ActionIcon>
                )}
            </Box>
            </motion.div>
        </Container>
    );
}
