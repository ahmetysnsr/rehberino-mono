import { Card, Image, Text, Group, rem, ActionIcon, Box, Badge } from '@mantine/core';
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

export function TourCardOverlay({ id, title, location, price, rating, averageRating, totalReviews, image, imageURLs, comments, isFeatured, category }: TourProps) {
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

    const isBestseller = isFeatured === true || (displayRating !== null && displayRating >= 4.8 && totalReviews !== undefined && totalReviews >= 1);

    const categoryLabel = category !== undefined && category !== null && category !== ''
        ? t(`categories.${categoryKeys[Number(category)]}`)
        : '';

    return (
        <Card 
            className="tour-card-overlay" 
            radius="lg" 
            style={{ 
                cursor: 'pointer', 
                height: '100%', 
                position: 'relative',
                overflow: 'hidden',
                border: 'none',
                boxShadow: '0 8px 20px rgba(0,0,0,0.12)'
            }} 
            onClick={() => navigate(`/tour/${id}`)}
        >
            {/* Background Image Container */}
            <Box style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, overflow: 'hidden' }}>
                <Image
                    className="tour-card-overlay-img"
                    src={displayImage}
                    h="100%"
                    w="100%"
                    alt={title}
                    fallbackSrc="https://placehold.co/600x400?text=Resim+Bulunamadı"
                    loading="lazy"
                    style={{
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease-out',
                        height: '100%',
                        width: '100%'
                    }}
                />
            </Box>

            {/* Dark Gradient Overlay */}
            <Box 
                style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    zIndex: 1,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.15) 100%)'
                }} 
            />

            {/* TopBadges: Bestseller, category, wishlist */}
            <Box style={{ position: 'absolute', top: 12, left: 12, right: 12, zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Group gap={6}>
                    {isBestseller && (
                        <Badge variant="gradient" gradient={{ from: 'yellow', to: 'orange', deg: 45 }} size="xs" style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
                            {t('tour.bestseller')}
                        </Badge>
                    )}
                    {categoryLabel && (
                        <Badge variant="filled" color="brand" size="xs" radius="sm" style={{ backdropFilter: 'blur(4px)', background: 'rgba(156, 54, 181, 0.85)' }}>
                            {categoryLabel}
                        </Badge>
                    )}
                </Group>

                <ActionIcon
                    variant="transparent"
                    radius="xl"
                    size="lg"
                    style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
                    onClick={toggleLike}
                >
                    <IconHeartFilled size={22} color={isLiked ? '#fa5252' : 'rgba(255,255,255,0.8)'} />
                </ActionIcon>
            </Box>

            {/* Content overlayed at bottom */}
            <Box 
                p="md" 
                style={{ 
                    position: 'absolute', 
                    bottom: 0, 
                    left: 0, 
                    right: 0, 
                    zIndex: 2, 
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end'
                }}
            >
                <Group justify="space-between" align="center" mb={6} wrap="nowrap">
                    <Group gap={4} c="rgba(255,255,255,0.8)" wrap="nowrap">
                        <IconMapPin size={12} color="rgba(255,255,255,0.8)" />
                        <Text size="xs" fw={500} truncate style={{ maxWidth: 140 }}>{location}</Text>
                    </Group>
                    
                    {displayRating !== null ? (
                        <Group gap={3} wrap="nowrap">
                            <IconStar size={12} color="#fcc419" fill="#fcc419" />
                            <Text size="xs" fw={700} c="white">{displayRating}</Text>
                            {totalReviews !== undefined && totalReviews > 0 && (
                                <Text size="xs" c="rgba(255,255,255,0.7)">({totalReviews})</Text>
                            )}
                        </Group>
                    ) : (
                        <Text size="xs" c="rgba(255,255,255,0.7)">{t('tour.new', 'Yeni')}</Text>
                    )}
                </Group>

                <Text fw={700} size="sm" c="white" lineClamp={2} style={{ lineHeight: 1.3, textShadow: '0 1px 3px rgba(0,0,0,0.5)' }} mb={8}>
                    {title}
                </Text>

                <Group justify="space-between" align="center" mt={4}>
                    <Text size="md" fw={800} c="white" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                        {typeof price === 'number' ? `₺${price.toLocaleString('tr-TR')}` : price}
                        <Text component="span" size="xs" fw={400} c="rgba(255,255,255,0.8)" ml={2}>
                            {t('tour.perPerson')}
                        </Text>
                    </Text>
                </Group>
            </Box>
        </Card>
    );
}
