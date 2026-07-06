import { Card, Image, Text, Group, rem, ActionIcon, Box, Badge, Avatar } from '@mantine/core';
import { IconStar, IconMapPin, IconHeartFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TourBadge } from './TourBadge';
import { useWishlistStore } from '../store/useWishlistStore';
import { useAuth } from '../contexts/AuthContext';

interface TourProps {
    id: number | string;
    title: string;
    location: string;
    price: string | number;
    rating?: number;
    averageRating?: number;
    totalReviews?: number;
    image?: string;
    imageURLs?: string[];
    comments?: any[];
    isFeatured?: boolean;
    mainOrganizer?: {
        id: string;
        name: string;
        profilePictureUrl?: string;
    };
    category?: number | string;
}

const categoryKeys = [
    'culture',
    'history',
    'adventure',
    'sea',
    'food',
    'nature'
];

export function TourCard({ id, title, location, price, rating, averageRating, totalReviews, image, imageURLs, comments, isFeatured, mainOrganizer, category }: TourProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { userId, userRole } = useAuth();
    const { wishlistIds, toggleWishlist } = useWishlistStore();
    const [localLiked, setLocalLiked] = useState(false);

    const isLiked = wishlistIds ? wishlistIds.includes(String(id)) : localLiked;

    const toggleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setLocalLiked(!isLiked);
        if (toggleWishlist) {
            await toggleWishlist(String(id), userId, userRole);
        }
    };

    const displayRating = averageRating !== undefined && averageRating > 0
        ? averageRating
        : (rating || (comments && comments.length > 0
            ? Math.round(comments.reduce((acc: number, curr: any) => acc + curr.starRating, 0) / comments.length * 10) / 10
            : null));

    const displayImage = image || (imageURLs && imageURLs.length > 0 ? imageURLs[0] : 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96');

    // Only show bestseller if it actually has ratings >= 4.8 AND has at least 1 review
    const isBestseller = isFeatured === true || (displayRating !== null && displayRating >= 4.8 && totalReviews !== undefined && totalReviews >= 1);

    const categoryLabel = category !== undefined && category !== null && category !== ''
        ? t(`categories.${categoryKeys[Number(category)]}`)
        : '';

    return (
        <Card className="tour-card" padding="none" radius="md" style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }} onClick={() => navigate(`/tour/${id}`)}>
            <Box className="tour-card-img-wrapper" style={{ position: 'relative' }}>
                <Image
                    className="tour-card-img"
                    src={displayImage}
                    h={{ base: 140, sm: 180 }}
                    alt={title}
                    fallbackSrc="https://placehold.co/600x400?text=Resim+Bulunamadı"
                    loading="lazy"
                />
                {isBestseller && (
                    <Badge variant="gradient" gradient={{ from: 'yellow', to: 'orange', deg: 45 }} size="sm" style={{ position: 'absolute', top: 12, left: 12, zIndex: 10, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}>
                        {t('tour.bestseller')}
                    </Badge>
                )}
                {categoryLabel && (
                    <Badge variant="filled" color="brand" size="xs" radius="sm" style={{ position: 'absolute', bottom: 8, left: 8, zIndex: 10, backdropFilter: 'blur(4px)', background: 'rgba(156, 54, 181, 0.85)' }}>
                        {categoryLabel}
                    </Badge>
                )}
                <ActionIcon
                    variant="transparent"
                    radius="xl"
                    size="lg"
                    style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}
                    onClick={toggleLike}
                >
                    <IconHeartFilled size={24} color={isLiked ? '#fa5252' : 'rgba(255,255,255,0.8)'} />
                </ActionIcon>
            </Box>

            <Box p="sm" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                    <Group justify="space-between" align="flex-start" mb={4} wrap="nowrap">
                        {isFeatured && <TourBadge text={t('tour.deal')} />}
                        <Group px={0} pb={0} gap={4} c="dimmed" wrap="nowrap">
                            <IconMapPin size={rem(14)} />
                            <Text size="xs" fw={500} truncate>{location}</Text>
                        </Group>
                        {displayRating !== null ? (
                            <Group gap={4} wrap="nowrap" mt={2}>
                                <IconStar size={rem(12)} color="#fcc419" fill="#fcc419" />
                                <Text size="xs" fw={600}>{displayRating}</Text>
                                {totalReviews !== undefined && totalReviews > 0 && (
                                    <Text size="xs" c="dimmed">({totalReviews})</Text>
                                )}
                            </Group>
                        ) : (
                            <Text size="xs" c="dimmed" mt={2}>{t('tour.new', 'Yeni')}</Text>
                        )}
                    </Group>
                    <Text fw={600} size="sm" c="var(--mantine-color-text)" lineClamp={2} style={{ lineHeight: 1.3 }} mb={4}>{title}</Text>
                    
                    {mainOrganizer && (
                        <Group 
                            gap={6} 
                            wrap="nowrap" 
                            style={{ cursor: 'pointer' }} 
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/guide/${mainOrganizer.id}`);
                            }}
                            mb={8}
                        >
                            <Avatar src={mainOrganizer.profilePictureUrl} size="xs" radius="xl" color="brand">
                                {mainOrganizer.name.substring(0, 2).toUpperCase()}
                            </Avatar>
                            <Text size="xs" fw={500} c="dimmed" style={{ '&:hover': { color: 'var(--mantine-color-brand-6)' } }}>
                                {mainOrganizer.name}
                            </Text>
                        </Group>
                    )}
                </div>

                <Text mt="sm" size="sm" fw={700} c="var(--mantine-color-text)">
                    {typeof price === 'number' ? `₺${price.toLocaleString('tr-TR')}` : price} <Text component="span" size="xs" fw={400} c="dimmed">{t('tour.perPerson')}</Text>
                </Text>
            </Box>
        </Card>
    );
}
