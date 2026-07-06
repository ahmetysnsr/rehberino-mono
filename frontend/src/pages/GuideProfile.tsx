import { ProfileCard } from "../components/ProfileCard.tsx"
import { Box, Flex, Text, Paper, Title, Stack, Center, Loader, Alert, SimpleGrid, Divider, Group, Button } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@mantine/hooks";
import { TourSection } from "../components/TourSection.tsx";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import { useParams, useNavigate } from "react-router-dom";
import { IconAlertCircle } from "@tabler/icons-react";
import { useToursFilter, useGuideProfile } from "../hooks/useTours";
import { useDocumentMetadata } from "../hooks/useDocumentMetadata";
import { useAuth } from "../contexts/AuthContext";

export function GuideProfile() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const isMobile = useMediaQuery('(max-width: 768px)');
    const { id } = useParams<{ id: string }>();
    const { userId } = useAuth();
    const isOwnProfile = id === userId;

    // 2. Rehberin genel bilgilerini getiren query
    const { data: guideInfo, isLoading: isLoadingInfo, isError: isErrorInfo } = useGuideProfile(id);

    useDocumentMetadata({
        titleKey: guideInfo?.name ? 'seo.guide_profile_title' : 'common.loading',
        titleParams: { name: guideInfo?.name || '' },
        descKey: guideInfo?.name ? 'seo.guide_profile_desc' : 'common.loading',
        descParams: { name: guideInfo?.name || '' },
    });

    // 1. Rehberin turlarını getiren query
    const { data: guideToursResult, isLoading: isLoadingTours, isError: isErrorTours } = useToursFilter({
        mainOrganizerId: id,
    }, !!id);

    const guideTours = guideToursResult?.items;

    // Dynamically calculate total reviews and average rating from tours list
    const totalReviews = guideTours?.reduce((acc: number, tour: any) => acc + (tour.totalReviews || 0), 0) || 0;

    const ratedTours = guideTours?.filter((tour: any) => tour.averageRating !== undefined && tour.averageRating > 0) || [];
    const totalReviewWeight = ratedTours.reduce((acc: number, tour: any) => acc + (tour.averageRating * (tour.totalReviews || 1)), 0);
    const totalReviewCount = ratedTours.reduce((acc: number, tour: any) => acc + (tour.totalReviews || 1), 0);

    const calculatedAvgRating = totalReviewCount > 0 ? (totalReviewWeight / totalReviewCount) : 0;
    const simpleAvgRating = ratedTours.length > 0
        ? ratedTours.reduce((acc: number, tour: any) => acc + tour.averageRating, 0) / ratedTours.length
        : 0;

    const finalAvgRating = calculatedAvgRating || simpleAvgRating || guideInfo?.averageRating || 0;

    const enrichedGuideInfo = guideInfo ? {
        ...guideInfo,
        averageRating: finalAvgRating,
        totalReviews: totalReviews
    } : null;

    // 2. Rehberin genel bilgilerini getiren query (already declared above)

    // Ortak yüklenme durumu
    const isPageLoading = isLoadingTours || isLoadingInfo;
    // Ortak hata durumu
    const isPageError = isErrorTours || isErrorInfo;

    if (isPageLoading) {
        return (
            <Center h="60vh">
                <Stack align="center">
                    <Loader color="brand" size="xl" variant="dots" />
                    <Text c="dimmed" size="sm">{t('common.loading', 'Yükleniyor...')}</Text>
                </Stack>
            </Center>
        );
    }

    if (isPageError || !id) {
        return (
            <Box py="xl">
                <Alert icon={<IconAlertCircle size={16} />} title={t('common.error', 'Hata')} color="red" radius="md">
                    {t('guide-page.errorLoading', 'Rehber bilgileri yüklenirken bir hata oluştu veya rehber bulunamadı.')}
                </Alert>
            </Box>
        );
    }

    return (
        <Stack gap="xl" py="md">
            {isOwnProfile && (
                <Alert color="brand" radius="md" title={t('guide-page.yourProfileTitle', 'Kendi Profiliniz')} mb="sm">
                    <Group justify="space-between" align="center" gap="md">
                        <Text size="sm">
                            {t('guide-page.yourProfileDesc', 'Bu sizin genel rehber profilinizdir. Ziyaretçilerin profilinizi nasıl gördüğünü inceliyorsunuz.')}
                        </Text>
                        <Button size="xs" color="brand" onClick={() => navigate('/guide-dashboard')}>
                            {t('guide-page.editProfile', 'Profili Düzenle')}
                        </Button>
                    </Group>
                </Alert>
            )}
            {/* Üst Bölüm: Profil Kartı ve Hakkında Yazısı */}
            <Flex
                gap="md"
                align="stretch"
                direction={isMobile ? "column" : "row"}
            >
                <Box w={isMobile ? "100%" : 300}>
                    <ProfileCard guide={enrichedGuideInfo} />
                </Box>

                <Box style={{ flex: 1 }}>
                    <Paper 
                        withBorder 
                        shadow="sm" 
                        p="xl" 
                        radius="md" 
                        h="100%" 
                        style={{ 
                            position: 'relative', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            justifyContent: 'space-between' 
                        }}
                    >
                        <div>
                            <Title order={2} mb="md">{t('guide-page.about', 'Hakkında')}</Title>
                            <Text size="lg" style={{ lineHeight: 1.6 }}>
                                {guideInfo?.bio || t('guide-page.noBio', 'Bu rehber henüz bir açıklama eklememiş.')}
                            </Text>
                        </div>
                        
                        <div>
                            <Divider my="md" />
                            <SimpleGrid cols={3} spacing="md" mt="xs">
                                <Box ta="center">
                                    <Text size="xs" c="dimmed" fw={500}>{t('guide-page.totalTours', 'Toplam Tur')}</Text>
                                    <Text size="lg" fw={700} c="brand">{guideTours?.length || 0}</Text>
                                </Box>
                                <Box ta="center">
                                    <Text size="xs" c="dimmed" fw={500}>{t('guide-page.avgRating', 'Ort. Puan')}</Text>
                                    <Text size="lg" fw={700} c="brand">{finalAvgRating > 0 ? finalAvgRating.toFixed(1) : t('tour.new', 'Yeni')}</Text>
                                </Box>
                                <Box ta="center">
                                    <Text size="xs" c="dimmed" fw={500}>{t('guide-page.totalReviews', 'Toplam Yorum')}</Text>
                                    <Text size="lg" fw={700} c="brand">{totalReviews}</Text>
                                </Box>
                            </SimpleGrid>
                        </div>
                    </Paper>
                </Box>
            </Flex>

            {/* Alt Bölüm: Rehberin Turları */}
            <Box mt="xl">
                {guideTours && guideTours.length > 0 ? (
                    <TourSection
                        title={t('guide-page.tours', 'Rehberin Turları')}
                        tours={guideTours}
                    />
                ) : (
                    <Paper p="xl" withBorder radius="md" ta="center">
                        <Text c="dimmed">{t('guide-page.noToursFound', 'Bu rehbere ait aktif tur bulunamadı.')}</Text>
                    </Paper>
                )}
            </Box>
        </Stack>
    );
}
