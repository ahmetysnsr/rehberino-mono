import { useState } from 'react';
import { Title, TextInput, ActionIcon, Group, rem, Box, Container, Text } from '@mantine/core';
import { IconSearch, IconAdjustmentsHorizontal, IconArrowRight } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

interface HeroSectionProps {
    value: string;
    onChange: (value: string) => void;
    onSearch?: (query: string) => void;
    onFilterClick?: () => void;
}

export function HeroSection({ value, onChange, onSearch, onFilterClick }: HeroSectionProps) {
    const { t } = useTranslation();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(value.trim());
        }
    };

    return (
        <Box 
            style={{ 
                position: 'relative', 
                height: 420, 
                borderRadius: rem(24),
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: rem(40),
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
            }}
        >
            {/* Animated breathing background zoom */}
            <div 
                className="hero-background-zoom"
                style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    backgroundImage: 'url(https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=1200&q=80)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            />
            
            {/* Darker premium gradient overlay */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.65) 100%)' }} />
            
            <Container size="md" style={{ position: 'relative', zIndex: 1, width: '100%' }}>
                <Title order={1} c="white" ta="center" mb="xs" style={{ fontSize: rem(46), fontWeight: 850, textShadow: '0 4px 16px rgba(0,0,0,0.4)', letterSpacing: '-0.5px' }}>
                    {t('home.question')}
                </Title>
                
                <Text c="rgba(255,255,255,0.92)" ta="center" size="lg" mb="xl" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)', maxWidth: rem(600), margin: '0 auto 28px auto', fontWeight: 500, lineHeight: 1.5 }}>
                    {t('home.heroSubtitle', 'Rehberino ile yerel rehberleri bulun, kişiselleştirilmiş benzersiz rotaları keşfedin.')}
                </Text>
                
                <form onSubmit={handleSubmit} style={{ maxWidth: rem(600), margin: '0 auto' }}>
                    <Group className="glass-search" gap="xs" style={{ padding: rem(8), borderRadius: rem(32) }}>
                        <TextInput
                            id="search-input"
                            placeholder={t('home.searchPlaceholder') || "Nereyi keşfetmek istersiniz?"}
                            size="lg"
                            radius="xl"
                            variant="unstyled"
                            style={{ flex: 1, paddingLeft: rem(16) }}
                            value={value}
                            onChange={(e) => onChange(e.currentTarget.value)}
                            leftSection={<IconSearch size={rem(20)} stroke={1.5} color="rgba(255, 255, 255, 0.7)" />}
                            rightSection={
                                value.trim().length > 0 ? (
                                    <ActionIcon id="search-submit" type="submit" radius="xl" color="brand" variant="filled" size="lg">
                                        <IconArrowRight size={rem(18)} stroke={2} />
                                    </ActionIcon>
                                ) : null
                            }
                        />
                        <ActionIcon id="filter-button" size={48} variant="filled" color="brand" radius="xl" onClick={onFilterClick}>
                            <IconAdjustmentsHorizontal size={rem(22)} color="white" />
                        </ActionIcon>
                    </Group>
                </form>
            </Container>
        </Box>
    );
}
