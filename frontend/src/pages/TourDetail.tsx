import { Container, Title, Text, Button, Image, Stack, Group, SimpleGrid, Card, List, ThemeIcon, rem, Rating, Avatar, Divider, Center, Alert, Box, Modal, NumberInput, Textarea, Skeleton, Badge } from '@mantine/core';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconCheck, IconX, IconClock, IconStar, IconArrowLeft, IconAlertCircle, IconUsers } from '@tabler/icons-react';
import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { notifications } from '@mantine/notifications';
import { useTourDetail, useTourComments, useMyReservations } from '../hooks/useTours';
import { useQueryClient } from '@tanstack/react-query';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function TourDetail() {
    const { id } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { userId, userRole } = useAuth();

    // Fetch Data
    const { data: tour, isLoading: tourLoading, error: tourError } = useTourDetail(id);
    const { data: reservations = [] } = useMyReservations(!!userId);

    const hasConfirmedReservation = reservations.some((res: any) => 
        String(res.tour?.id || res.tourId) === String(id) && 
        res.status === 1
    );
    const hasExistingReservation = reservations.some((res: any) => 
        String(res.tour?.id || res.tourId) === String(id) && 
        (res.status === 0 || res.status === 1)
    );
    const isTourPassed = tour?.startDate ? new Date(tour.startDate) < new Date() : false;
    const canComment = hasConfirmedReservation && isTourPassed;

    useDocumentMetadata({
        titleKey: tour?.title ? 'seo.tour_detail_title' : 'common.loading',
        titleParams: { title: tour?.title || '' },
        descKey: tour?.description ? 'seo.tour_detail_desc' : 'common.loading',
        descParams: { description: tour?.description?.substring(0, 150) || '' },
    });

    // UI States
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [activeImage, setActiveImage] = useState<string | null>(null);
    const [participants, setParticipants] = useState<number | string>(1);
    const [bookingLoading, setBookingLoading] = useState(false);

    // Comment States
    const queryClient = useQueryClient();
    const [newRating, setNewRating] = useState<number>(5);
    const [newCommentText, setNewCommentText] = useState('');
    const [commentLoading, setCommentLoading] = useState(false);

    // Fetch Data (already declared above)
    const { data: commentsInfo = { averageRating: 0, totalCount: 0, comments: [] } } = useTourComments(id);

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCommentText.trim()) {
            notifications.show({ title: t('tour.warning'), message: t('tour.commentRequired', 'Yorum metni boş olamaz.'), color: 'orange' });
            return;
        }

        setCommentLoading(true);
        try {
            await api.post('/comments', {
                tourId: id,
                content: newCommentText,
                starRating: newRating
            });

            notifications.show({
                title: t('tour.success'),
                message: t('tour.commentSuccess', 'Yorumunuz başarıyla eklendi.'),
                color: 'teal',
                icon: <IconCheck size={16} />,
            });
            setNewCommentText('');
            setNewRating(5);
            queryClient.invalidateQueries({ queryKey: ['comments', id] });
            queryClient.invalidateQueries({ queryKey: ['tour', id] });
        } catch (error) {
            notifications.show({
                title: t('tour.error'),
                message: t('tour.commentError', 'Yorum gönderilirken bir hata oluştu.'),
                color: 'red',
            });
        } finally {
            setCommentLoading(false);
        }
    };

    const handleBooking = async () => {
        if (!userId) {
            notifications.show({ title: t('tour.warning'), message: t('tour.loginRequired'), color: 'orange' });
            navigate('/login');
            return;
        }

        if (userRole !== 'Customer') {
            notifications.show({ title: t('tour.info'), message: t('tour.customerOnly'), color: 'orange' });
            return;
        }

        setBookingLoading(true);
        try {
            await api.post('/reservations', {
                tourId: id,
                numberOfParticipants: Number(participants),
            });

            notifications.show({
                title: t('tour.success'),
                message: t('tour.bookingSuccess'),
                color: 'teal',
                icon: <IconCheck size={16} />,
            });
            setIsBookingModalOpen(false);
        } catch (error: any) {
            const msg = error.response?.data?.message || error.response?.data || t('tour.bookingError');
            notifications.show({
                title: t('tour.error'),
                message: typeof msg === 'string' ? msg : t('tour.bookingError'),
                color: 'red',
            });
        } finally {
            setBookingLoading(false);
        }
    };

    if (tourLoading) {
        return (
            <Container py="xl">
                <Skeleton height={40} width="30%" mb="xl" />
                <Skeleton height={400} radius="md" mb="xl" />
                <SimpleGrid cols={{ base: 1, md: 3 }}>
                    <Skeleton height={300} style={{ gridColumn: 'span 2' }} />
                    <Skeleton height={200} />
                </SimpleGrid>
            </Container>
        );
    }

    if (tourError || !tour) {
        return (
            <Container py="xl">
                <Alert icon={<IconAlertCircle size={16} />} title={t('tour.error')} color="red" variant="filled">
                    {t('tour.errorLoading')}
                </Alert>
                <Button mt="md" variant="light" onClick={() => navigate(-1)}>{t('tour.goBack')}</Button>
            </Container>
        );
    }

    const rating = commentsInfo.averageRating ? commentsInfo.averageRating.toFixed(1) : "0.0";
    const reviews = commentsInfo.totalCount;
    const durationDays = tour.startDate && tour.endDate ? Math.ceil((new Date(tour.endDate).getTime() - new Date(tour.startDate).getTime()) / (1000 * 60 * 60 * 24)) : 1;
    const duration = tour.duration || (durationDays > 1 ? t('tour.days', { count: durationDays }) : t('tour.1day'));
    const images = tour.imageURLs && tour.imageURLs.length > 0 ? tour.imageURLs : ["https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96"];

    const categoryKeys = [
        'culture',
        'history',
        'adventure',
        'sea',
        'food',
        'nature'
    ];

    const categoryLabel = tour.category !== undefined && tour.category !== null && tour.category !== ''
        ? t(`categories.${categoryKeys[Number(tour.category)]}`)
        : '';

    const GalleryItem = ({ src, height }: { src: string, height: number | string }) => (
        <Box 
            onClick={() => setActiveImage(src)}
            style={{ 
                overflow: 'hidden', 
                borderRadius: rem(12), 
                cursor: 'pointer',
                position: 'relative',
                height: height
            }}
        >
            <Image 
                src={src} 
                h="100%" 
                fallbackSrc="https://placehold.co/600x400?text=Resim+Bulunamadı" 
                style={{ 
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            />
        </Box>
    );

    const renderGallery = () => {
        const count = images.length;
        if (count === 1) return <GalleryItem src={images[0]} height={450} />;
        if (count === 2) return <SimpleGrid cols={2} spacing="md"><GalleryItem src={images[0]} height={400} /><GalleryItem src={images[1]} height={400} /></SimpleGrid>;
        
        return (
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md" mb="xl">
                <GalleryItem src={images[0]} height={400} />
                <SimpleGrid cols={2} spacing="md">
                    {images.slice(1, 5).map((img, i) => (
                        <GalleryItem key={i} src={img} height={192} />
                    ))}
                    {/* Filling empty slots with the first image but it's unique now */}
                    {images.length < 5 && images.length > 1 && Array(4 - (images.length - 1)).fill(0).map((_, i) => (
                         <Box key={`empty-${i}`} h={192} bg="gray.1" style={{ borderRadius: rem(12) }} />
                    ))}
                </SimpleGrid>
            </SimpleGrid>
        );
    };

    return (
        <Container size="xl" py="xl">
            <Button variant="subtle" color="gray" leftSection={<IconArrowLeft size={16} />} onClick={() => navigate(-1)} mb="md">
                {t('tour.goBack')}
            </Button>

            <Group align="flex-start" justify="space-between" mb="xl">
                <div>
                    <Title order={1}>{tour.title}</Title>
                    <Group gap="xs" mt="xs" c="dimmed">
                        <Group gap={4}>
                            <IconStar size={rem(16)} color="#fcc419" fill="#fcc419" />
                            <Text fw={600} c="var(--mantine-color-text)">{rating}</Text>
                            <Text>{t('tour.reviewsCount', { count: reviews })}</Text>
                        </Group>
                        <Text>•</Text>
                        <Text>{tour.location}</Text>
                        {categoryLabel && (
                            <>
                                <Text>•</Text>
                                <Badge variant="light" color="brand" size="sm" radius="sm">
                                    {categoryLabel}
                                </Badge>
                            </>
                        )}
                        <Text>•</Text>
                        {tour.mainOrganizer ? (
                            <Text fw={700} c="brand.7" style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate(`/guide/${tour.mainOrganizer?.id}`)}>
                                {tour.mainOrganizer.name}
                            </Text>
                        ) : (
                            <Text fw={700} c="brand.7" style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate(`/guide/${tour.mainOrganizer?.id || tour.mainOrganizerId}`)}>
                                {t('tour.viewOrganizerProfile', 'Rehber Profilini Gör')}
                            </Text>
                        )}
                    </Group>
                </div>
            </Group>

            <Box mb="xl">
                {renderGallery()}
            </Box>

            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
                <Stack style={{ gridColumn: 'span 2' }}>
                    <Title order={3}>{t('tour.aboutTour')}</Title>
                    <Text lh={1.6}>{tour.description}</Text>

                    <Title order={3} mt="md">{t('tour.highlights')}</Title>
                    <Group gap="xl">
                        <Group gap="xs">
                            <ThemeIcon color="brand.6" variant="light" size="lg" radius="md"><IconClock size={20} /></ThemeIcon>
                            <div><Text size="sm" c="dimmed">{t('tour.duration')}</Text><Text fw={500}>{duration}</Text></div>
                        </Group>
                    </Group>

                    <Divider my="xl" />
                    <Title order={3} mb="md">{t('tour.reviews')}</Title>
                    <Group gap="xs" mb="lg">
                        <Text size="xl" fw={700}>{rating}</Text>
                        <Rating value={Number(rating)} fractions={2} readOnly />
                        <Text c="dimmed">{t('tour.reviewsCountDescription', { count: reviews, defaultValue: `(${reviews} yorum)` })}</Text>
                    </Group>

                    {userRole === 'Customer' && (
                        canComment ? (
                            <Card withBorder radius="md" p="md" mb="lg">
                                <Text fw={600} size="sm" mb="xs">{t('tour.writeReview', 'Yorum Yap & Puan Ver')}</Text>
                                <form onSubmit={handleCommentSubmit}>
                                    <Stack gap="xs">
                                        <Rating value={newRating} onChange={(val) => setNewRating(val)} size="md" />
                                        <Textarea 
                                            placeholder={t('tour.reviewPlaceholder', 'Turla ilgili deneyimlerinizi paylaşın...')}
                                            value={newCommentText}
                                            onChange={(e) => setNewCommentText(e.currentTarget.value)}
                                            minRows={2}
                                            radius="md"
                                            required
                                        />
                                        <Button type="submit" color="brand" size="xs" style={{ alignSelf: 'flex-end' }} loading={commentLoading}>
                                            {t('tour.submitReview', 'Gönder')}
                                        </Button>
                                    </Stack>
                                </form>
                            </Card>
                        ) : (
                            <Alert icon={<IconAlertCircle size={16} />} title={t('tour.reviewNotAvailableTitle', 'Değerlendirme Yapılamaz')} color="blue" variant="light" mb="lg">
                                {t('tour.reviewNotAvailableDesc', 'Bu tura yorum yapabilmek için onaylanmış bir rezervasyonunuzun bulunması ve turun gerçekleşmiş olması gerekmektedir.')}
                            </Alert>
                        )
                    )}
                    
                    <Stack gap="md">
                        {commentsInfo.comments?.map((comment: any) => (
                            <Card key={comment.id} withBorder radius="md" p="md">
                                <Group mb="xs">
                                    <Avatar color="cyan" radius="xl">{comment.userName?.substring(0, 2).toUpperCase()}</Avatar>
                                    <div><Text size="sm" fw={500}>{comment.userName}</Text><Text size="xs" c="dimmed">{new Date(comment.createdAt).toLocaleDateString()}</Text></div>
                                </Group>
                                <Rating value={comment.starRating} readOnly size="sm" mb="xs" />
                                <Text size="sm">{comment.content}</Text>
                            </Card>
                        ))}
                    </Stack>
                </Stack>

                <div style={{ position: 'sticky', top: rem(90), height: 'fit-content' }}>
                    {hasExistingReservation && (
                        <Alert 
                            icon={<IconAlertCircle size={16} />} 
                            title={t('tour.alreadyBookedTitle', 'Katılım Durumu')} 
                            color="orange" 
                            variant="light" 
                            mb="md"
                            radius="md"
                        >
                            {t('tour.alreadyBookedDesc', 'Sen bu tura daha öncesinde katıldın / rezervasyon yaptın.')}
                        </Alert>
                    )}
                    <Card withBorder shadow="sm" radius="md" p="xl" mb="md">
                        <Group justify="space-between" align="flex-end" mb="xl">
                            <Title order={2} c="dark.9">₺{tour.price}</Title>
                            <Text c="dimmed" size="sm" pb={4}>{t('tour.perPerson')}</Text>
                        </Group>
                        {hasExistingReservation ? (
                            <Button fullWidth size="lg" color="gray" radius="md" disabled>
                                {t('tour.booked', 'Booked')}
                            </Button>
                        ) : (
                            <Button fullWidth size="lg" color="brand" radius="md" onClick={() => setIsBookingModalOpen(true)}>
                                {t('tour.bookNow')}
                            </Button>
                        )}
                    </Card>

                    <Card withBorder shadow="sm" radius="md" p="md">
                        <Stack gap="sm">
                            <Text size="sm" fw={600}>{t('tour.aboutOrganizer', 'Rehber Hakkında')}</Text>
                            <Group gap="sm">
                                <Avatar src={tour.mainOrganizer?.profilePictureUrl} size="md" radius="xl" color="brand">
                                    {tour.mainOrganizer?.name?.substring(0, 2).toUpperCase() || 'RP'}
                                </Avatar>
                                <div style={{ flex: 1 }}>
                                    <Text size="sm" fw={700}>{tour.mainOrganizer?.name || t('tour.localGuide', 'Yerel Rehber')}</Text>
                                    <Text size="xs" c="dimmed">{t('tour.verifiedGuide', 'Doğrulanmış Rehber')}</Text>
                                </div>
                            </Group>
                            <Button variant="outline" fullWidth color="brand" onClick={() => navigate(`/guide/${tour.mainOrganizer?.id || tour.mainOrganizerId}`)}>
                                {t('tour.viewOrganizerPage', 'Rehber Sayfasını Görüntüle')}
                            </Button>
                        </Stack>
                    </Card>
                </div>
            </SimpleGrid>

            {/* Lightbox Modal */}
            <Modal 
                opened={!!activeImage} 
                onClose={() => setActiveImage(null)} 
                size="70%" 
                padding={0} 
                withCloseButton={false}
                centered
                radius="md"
            >
                {activeImage && (
                    <Image 
                        src={activeImage} 
                        radius="md"
                        style={{ maxHeight: '90vh', objectFit: 'contain' }} 
                    />
                )}
            </Modal>

            {/* Booking Modal */}
            <Modal opened={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} title={t('tour.bookingDetails')} centered radius="md">
                <Stack>
                    {(() => {
                        const remainingCapacity = tour.capacity - (tour.bookedCount || 0);
                        return (
                            <>
                                <Text size="sm">
                                    {t('tour.howManyParticipants')} 
                                    <Text component="span" c="dimmed" size="xs" ml="xs">
                                        ({t('tour.remainingCapacity', { count: remainingCapacity, defaultValue: `Kalan Kontenjan: ${remainingCapacity} kişi` })})
                                    </Text>
                                </Text>
                                <NumberInput 
                                    value={participants} 
                                    onChange={(val) => setParticipants(val)} 
                                    min={1} 
                                    max={remainingCapacity > 0 ? remainingCapacity : 1} 
                                    disabled={remainingCapacity <= 0}
                                    leftSection={<IconUsers size={16} />} 
                                    radius="md" 
                                />
                                <Divider my="sm" />
                                <Group justify="space-between">
                                    <Text fw={700}>{t('tour.totalPrice')}</Text>
                                    <Text fw={700} size="xl" color="brand">₺{Number(participants) * tour.price}</Text>
                                </Group>
                                <Button 
                                    fullWidth 
                                    color="brand" 
                                    radius="md" 
                                    mt="md" 
                                    loading={bookingLoading} 
                                    disabled={remainingCapacity <= 0}
                                    onClick={handleBooking}
                                >
                                    {remainingCapacity <= 0 ? t('tour.noVacancy', 'Kontenjan Dolu') : t('tour.confirmBooking')}
                                </Button>
                            </>
                        );
                    })()}
                </Stack>
            </Modal>
        </Container>
    );
}
