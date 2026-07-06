import { Container, Title, Text, Paper, Avatar, Group, Button, Tabs, SimpleGrid, Stack, Badge, Center, Loader, Alert, Modal, TextInput, PasswordInput } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { IconCalendarEvent, IconHistory, IconMapOff, IconCompass, IconHeart, IconAlertCircle, IconSettings } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';
import { TourCard } from '../components/TourCard';
import { useAuth } from '../contexts/AuthContext';
import { useWishlistStore } from '../store/useWishlistStore';
import { useMyReservations } from '../hooks/useTours';
import { useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function Profile() {
    useDocumentMetadata({
        titleKey: 'seo.profile_title',
        descKey: 'seo.profile_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const { userId, userRole, userName, email, logout, login } = useAuth();
    const { wishlistTours, fetchWishlist } = useWishlistStore();
    
    // Fetch wishlist when profile mounts
    useEffect(() => {
        if (userRole === 'TourGuide' || userRole === 'TourCompany' || userRole === 'Organizer') {
            navigate(`/guide/${userId}`, { replace: true });
        } else {
            fetchWishlist(userId, userRole);
        }
    }, [userId, userRole, fetchWishlist, navigate]);
    
    // İsmin baş harflerini alma
    const initials = userName 
        ? userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() 
        : 'U';

    const { data: reservations = [], isLoading: loading, error } = useMyReservations();
    const queryClient = useQueryClient();
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    // Settings Modal States
    const [settingsOpened, setSettingsOpened] = useState(false);
    const [updatingSettings, setUpdatingSettings] = useState(false);
    const [newName, setNewName] = useState(userName || '');
    const [newEmail, setNewEmail] = useState(email || '');
    const [newPhone, setNewPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');

    // Update form when userName/email loads/changes
    useEffect(() => {
        if (userName) setNewName(userName);
        if (email) setNewEmail(email);
    }, [userName, email]);

    const handleCancelReservation = async (reservationId: string) => {
        if (!window.confirm(t('profile.confirmCancelReservation', 'Bu rezervasyonu iptal etmek istediğinize emin misiniz?'))) {
            return;
        }

        setCancellingId(reservationId);
        try {
            await api.put(`/reservations/${reservationId}/cancel`);
            notifications.show({
                title: t('tour.success', 'Başarılı'),
                message: t('profile.cancelSuccess', 'Rezervasyonunuz başarıyla iptal edildi.'),
                color: 'teal',
            });
            queryClient.invalidateQueries({ queryKey: ['myReservations'] });
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('profile.cancelError', 'İptal işlemi sırasında bir hata oluştu.'),
                color: 'red',
            });
        } finally {
            setCancellingId(null);
        }
    };

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) {
            notifications.show({
                title: t('tour.warning', 'Uyarı'),
                message: t('profile.nameRequired', 'İsim alanı boş bırakılamaz.'),
                color: 'orange',
            });
            return;
        }

        setUpdatingSettings(true);
        try {
            const response = await api.put(`/customers/${userId}`, {
                name: newName,
                email: newEmail,
                phone: newPhone || null,
                password: newPassword || 'Sifre.123!'
            });

            const newToken = response.data?.token;
            if (newToken) {
                login(newToken);
            }

            const emailChanged = newEmail.toLowerCase() !== (email || '').toLowerCase();
            if (emailChanged) {
                notifications.show({
                    title: t('tour.success', 'Başarılı'),
                    message: t('profile.emailUpdateSuccess', 'E-posta adresiniz güncellendi! Hesabınızı onaylamak için doğrulama sayfasına yönlendiriliyorsunuz...'),
                    color: 'teal',
                });
                setSettingsOpened(false);
                setTimeout(() => {
                    navigate('/verify-page');
                }, 2000);
            } else {
                notifications.show({
                    title: t('tour.success', 'Başarılı'),
                    message: t('profile.settingsUpdateSuccess', 'Profil bilgileriniz güncellendi.'),
                    color: 'teal',
                });
                setSettingsOpened(false);
            }
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('profile.settingsUpdateError', 'Profil güncellenirken bir hata oluştu.'),
                color: 'red',
            });
        } finally {
            setUpdatingSettings(false);
        }
    };

    const now = new Date();
    
    // Rezervasyonları tur tarihlerine göre ayır
    const upcomingReservations = reservations.filter((res: any) => new Date(res.tour.startDate) >= now && res.status !== 2); // 2: Cancelled
    const pastReservations = reservations.filter((res: any) => new Date(res.tour.startDate) < now || res.status === 2);

    const getStatusBadge = (status: number) => {
        switch (status) {
            case 0: return <Badge color="orange" variant="light">{t('profile.statusPending', 'Onay Bekliyor')}</Badge>;
            case 1: return <Badge color="green" variant="light">{t('profile.statusConfirmed', 'Onaylandı')}</Badge>;
            case 2: return <Badge color="red" variant="light">{t('profile.statusCancelled', 'İptal Edildi')}</Badge>;
            default: return null;
        }
    };

    if (loading) {
        return (
            <Container py="xl">
                <Center py={100}><Loader color="brand" variant="dots" /></Center>
            </Container>
        );
    }

    if (error) {
        return (
            <Container py="xl">
                <Alert icon={<IconAlertCircle size={16} />} title={t('tour.error', 'Hata')} color="red">
                    {t('profile.errorLoadingReservations', 'Rezervasyonlar yüklenirken bir sorun oluştu.')}
                </Alert>
            </Container>
        );
    }

    return (
        <Container size="lg" py="xl">
            <Paper radius="md" withBorder p="lg" mb="xl">
                <Group justify="space-between">
                    <Group>
                        <Avatar size={80} radius={80} color="brand">{initials}</Avatar>
                        <div>
                            <Title order={3}>{userName || t('profile.customer', 'Kullanıcı')}</Title>
                            {email && <Text c="dimmed" fz="sm">{email}</Text>}
                        </div>
                    </Group>
                    <Group>
                        <Button variant="default" leftSection={<IconSettings size={16} />} onClick={() => setSettingsOpened(true)}>{t('profile.settings')}</Button>
                        <Button variant="light" color="red" onClick={() => { logout(); navigate('/login'); }}>{t('profile.logout')}</Button>
                    </Group>
                </Group>
            </Paper>

            <Tabs defaultValue="upcoming" variant="outline" radius="md">
                <Tabs.List mb="md">
                    <Tabs.Tab value="upcoming" leftSection={<IconCalendarEvent size={16} />}>
                        {t('profile.upcomingTours', 'Katılacağım Turlar')}
                    </Tabs.Tab>
                    <Tabs.Tab value="past" leftSection={<IconHistory size={16} />}>
                        {t('profile.pastTours', 'Geçmiş Turlarım')}
                    </Tabs.Tab>
                    <Tabs.Tab value="wishlist" leftSection={<IconHeart size={16} />}>
                        {t('profile.favorites', 'Favorilerim')}
                    </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="upcoming">
                    {upcomingReservations.length > 0 ? (
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                            {upcomingReservations.map((res) => (
                                <Stack key={res.id} gap="xs">
                                    <TourCard 
                                        id={res.tour.id}
                                        title={res.tour.title}
                                        location={res.tour.location}
                                        price={res.tour.price}
                                        averageRating={res.tour.averageRating}
                                        totalReviews={res.tour.totalReviews}
                                        image={res.tour.imageURLs?.[0] || 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96'}
                                        category={res.tour.category}
                                    />
                                    <Group justify="center">
                                        {getStatusBadge(res.status)}
                                        <Text size="xs" c="dimmed">{t('profile.peopleCount', { count: res.numberOfParticipants, defaultValue: `${res.numberOfParticipants} Kişi` })}</Text>
                                    </Group>
                                    {(res.status === 0 || res.status === 1) && (
                                        <Button 
                                            variant="light" 
                                            color="red" 
                                            size="xs" 
                                            fullWidth
                                            loading={cancellingId === res.id}
                                            onClick={() => handleCancelReservation(res.id)}
                                        >
                                            {t('profile.cancelReservation', 'İptal Et')}
                                        </Button>
                                    )}
                                </Stack>
                            ))}
                        </SimpleGrid>
                    ) : (
                        <Paper withBorder p="xl" radius="md" ta="center" mt="md" bg="var(--mantine-color-body)">
                            <Stack align="center" gap="xs">
                                <IconMapOff size={48} color="var(--mantine-color-dimmed)" opacity={0.5} />
                                <Title order={4}>{t('profile.noUpcomingToursTitle', 'Henüz Yaklaşan Bir Turunuz Yok')}</Title>
                                <Text c="dimmed" size="sm" maw={300}>
                                    {t('profile.noUpcomingToursDesc', 'Dünya keşfedilmeyi bekleyen harika yerlerle dolu. Hemen bir tura katılıp yeni anılar biriktirmeye başlayın!')}
                                </Text>
                                <Button mt="md" color="brand" leftSection={<IconCompass size={16} />} onClick={() => navigate('/')}>
                                    {t('profile.exploreTours', 'Turları Keşfet')}
                                </Button>
                            </Stack>
                        </Paper>
                    )}
                </Tabs.Panel>

                <Tabs.Panel value="past">
                    {pastReservations.length > 0 ? (
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                            {pastReservations.map((res) => (
                                <Stack key={res.id} gap="xs">
                                    <TourCard 
                                        id={res.tour.id}
                                        title={res.tour.title}
                                        location={res.tour.location}
                                        price={res.tour.price}
                                        averageRating={res.tour.averageRating}
                                        totalReviews={res.tour.totalReviews}
                                        image={res.tour.imageURLs?.[0] || 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96'}
                                        category={res.tour.category}
                                    />
                                    <Group justify="center">
                                        {res.status === 2 ? <Badge color="gray">{t('profile.statusCancelled', 'İptal')}</Badge> : <Badge color="gray">{t('profile.statusCompleted', 'Tamamlandı')}</Badge>}
                                    </Group>
                                </Stack>
                            ))}
                        </SimpleGrid>
                    ) : (
                        <Paper withBorder p="xl" radius="md" ta="center" mt="md" bg="var(--mantine-color-body)">
                            <Text c="dimmed">{t('profile.noPastTours', 'Geçmiş turunuz bulunmuyor.')}</Text>
                        </Paper>
                    )}
                </Tabs.Panel>

                <Tabs.Panel value="wishlist">
                    {wishlistTours && wishlistTours.length > 0 ? (
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                            {wishlistTours.map((tour) => (
                                <TourCard 
                                    key={tour.id}
                                    id={tour.id}
                                    title={tour.title}
                                    location={tour.location}
                                    price={tour.price}
                                    averageRating={tour.averageRating}
                                    totalReviews={tour.totalReviews}
                                    image={tour.imageURLs?.[0] || 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96'}
                                    category={tour.category}
                                />
                            ))}
                        </SimpleGrid>
                    ) : (
                        <Paper withBorder p="xl" radius="md" ta="center" mt="md" bg="var(--mantine-color-body)">
                            <Stack align="center" gap="xs">
                                <IconHeart size={48} color="var(--mantine-color-dimmed)" opacity={0.5} />
                                <Title order={4}>{t('profile.noFavoritesTitle', 'Favori Turunuz Bulunmuyor')}</Title>
                                <Text c="dimmed" size="sm" maw={300}>
                                    {t('profile.noFavoritesDesc', 'İlginizi çeken turları favorilerinize ekleyerek daha sonra kolayca bulabilirsiniz.')}
                                </Text>
                                <Button mt="md" color="brand" leftSection={<IconCompass size={16} />} onClick={() => navigate('/')}>
                                    {t('profile.exploreTours', 'Turları Keşfet')}
                                </Button>
                            </Stack>
                        </Paper>
                    )}
                </Tabs.Panel>
            </Tabs>

            {/* Settings Modal */}
            <Modal 
                opened={settingsOpened} 
                onClose={() => setSettingsOpened(false)} 
                title={t('profile.editSettings', 'Profil Ayarları')} 
                centered 
                radius="md"
            >
                <form onSubmit={handleSaveSettings}>
                    <Stack>
                        <TextInput 
                            label={t('profile.nameLabel', 'Ad Soyad')} 
                            required 
                            value={newName} 
                            onChange={(e) => setNewName(e.currentTarget.value)} 
                            radius="md"
                        />
                        <TextInput 
                            label={t('profile.emailLabel', 'E-posta Adresi')} 
                            required 
                            type="email"
                            value={newEmail} 
                            onChange={(e) => setNewEmail(e.currentTarget.value)} 
                            radius="md"
                        />
                        <TextInput 
                            label={t('profile.phoneLabel', 'Telefon Numarası')} 
                            placeholder="Örn: 05551234567" 
                            value={newPhone} 
                            onChange={(e) => setNewPhone(e.currentTarget.value)} 
                            radius="md"
                        />
                        <PasswordInput 
                            label={t('profile.newPasswordLabel', 'Yeni Şifre')} 
                            placeholder={t('profile.newPasswordPlaceholder', 'Değiştirmek istemiyorsanız boş bırakın')} 
                            value={newPassword} 
                            onChange={(e) => setNewPassword(e.currentTarget.value)} 
                            radius="md"
                        />
                        <Button 
                            type="submit" 
                            color="brand" 
                            fullWidth 
                            radius="md" 
                            mt="md" 
                            loading={updatingSettings}
                        >
                            {t('profile.saveSettings', 'Değişiklikleri Kaydet')}
                        </Button>
                    </Stack>
                </form>
            </Modal>
        </Container>
    );
}
