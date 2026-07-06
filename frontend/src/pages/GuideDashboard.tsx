import { Container, Title, Text, Card, Group, Tabs, Button, Center, Loader, Alert, TextInput, Textarea, Select, PasswordInput, Stack, MultiSelect } from '@mantine/core';
import { IconBriefcase, IconUsers, IconSettings, IconPlus, IconCalendarEvent, IconAlertCircle } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { notifications } from '@mantine/notifications';
import { ImageUpload } from '../components/ImageUpload';

import { DashboardStats } from '../components/dashboard/DashboardStats';
import { ToursTable } from '../components/dashboard/ToursTable';
import { AttendeesTable } from '../components/dashboard/AttendeesTable';
import { TodayTasks } from '../components/dashboard/TodayTasks';
import { CalendarView } from '../components/dashboard/CalendarView';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function GuideDashboard() {
    useDocumentMetadata({
        titleKey: 'seo.guide_dashboard_title',
        descKey: 'seo.guide_dashboard_desc',
    });

    const navigate = useNavigate();
    const { t } = useTranslation();
    const { userId, logout, login, email } = useAuth();
    const [tours, setTours] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Guide Settings States
    const [guideName, setGuideName] = useState('');
    const [guideEmail, setGuideEmail] = useState('');
    const [guidePhone, setGuidePhone] = useState('');
    const [guideBio, setGuideBio] = useState('');
    const [guideType, setGuideType] = useState('TourGuide');
    const [guidePassword, setGuidePassword] = useState('');
    const [guideProfilePicture, setGuideProfilePicture] = useState('');
    const [languages, setLanguages] = useState<{ value: string; label: string }[]>([]);
    const [guideLanguages, setGuideLanguages] = useState<string[]>([]);
    const [fetchingSettings, setFetchingSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);

    const fetchGuideSettings = async () => {
        if (!userId) return;
        setFetchingSettings(true);
        try {
            const response = await api.get(`/organizers/${userId}`);
            const data = response.data;
            setGuideName(data.name || '');
            setGuideEmail(data.email || '');
            setGuidePhone(data.phoneNumber || '');
            setGuideBio(data.bio || '');
            setGuideType(data.companyName ? 'TourCompany' : 'TourGuide');
            setGuideProfilePicture(data.profilePictureUrl || '');
            setGuideLanguages((data.languages || []).map((l: any) => l.id));
        } catch {
            notifications.show({ title: t('tour.error', 'Hata'), message: t('dashboard.errorSettingsLoading', 'Ayarlar yüklenirken hata oluştu.'), color: 'red' });
        } finally {
            setFetchingSettings(false);
        }
    };

    useEffect(() => {
        const fetchLanguages = async () => {
            try {
                const response = await api.get('/languages'); 
                if(response.data && Array.isArray(response.data)) {
                    setLanguages(response.data.map((l: any) => ({ value: l.id, label: l.nativeName })));
                }
            } catch (error) {
                console.error("Diller yüklenemedi");
            }
        };
        fetchLanguages();
    }, []);

    useEffect(() => {
        if (userId) {
            fetchGuideSettings();
        }
    }, [userId]);

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!guideName.trim()) {
            notifications.show({ title: t('tour.warning', 'Uyarı'), message: t('profile.nameRequired', 'İsim alanı boş bırakılamaz.'), color: 'orange' });
            return;
        }

        setSavingSettings(true);
        try {
            const response = await api.put(`/organizers/${userId}`, {
                name: guideName,
                email: guideEmail,
                phone: guidePhone || null,
                password: guidePassword || 'Sifre.123!',
                bio: guideBio || null,
                organizerType: guideType,
                profilePictureUrl: guideProfilePicture || null,
                languageIds: guideLanguages
            });

            const newToken = response.data?.token;
            if (newToken) {
                login(newToken);
            }

            const emailChanged = guideEmail.toLowerCase() !== (email || '').toLowerCase();
            if (emailChanged) {
                notifications.show({
                    title: t('tour.success', 'Başarılı'),
                    message: t('profile.emailUpdateSuccess', 'E-posta adresiniz güncellendi! Hesabınızı onaylamak için doğrulama sayfasına yönlendiriliyorsunuz...'),
                    color: 'teal',
                });
                setTimeout(() => {
                    navigate('/verify-page');
                }, 2000);
            } else {
                notifications.show({
                    title: t('tour.success', 'Başarılı'),
                    message: t('dashboard.settingsUpdated', 'Profil ayarlarınız güncellendi.'),
                    color: 'teal',
                });
            }
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('dashboard.errorSettingsSave', 'Ayarlar kaydedilirken hata oluştu.'),
                color: 'red',
            });
        } finally {
            setSavingSettings(false);
        }
    };

    useEffect(() => {
        const fetchMyTours = async () => {
            if (!userId) return;
            try {
                const response = await api.get(`/tours/by-organizer/${userId}`);
                setTours(response.data);
            } catch (err) {
                setError(t('dashboard.errorLoading', "Turlar yüklenirken bir hata oluştu."));
            } finally {
                setLoading(false);
            }
        };

        fetchMyTours();
    }, [userId]);

    if (loading) {
        return (
            <Center py="xl">
                <Loader color="brand" variant="dots" />
            </Center>
        );
    }

    if (error) {
        return (
            <Container size="xl" py="xl">
                <Alert icon={<IconAlertCircle size={16} />} title={t('tour.error', 'Hata')} color="red">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container size="xl" py="xl">
            <Group justify="space-between" align="flex-end" mb="xl">
                <div>
                    <Title order={2}>{t('dashboard.title')}</Title>
                    <Text c="dimmed">{t('dashboard.subtitle', 'Turlarınızı yönetin, katılımcıları takip edin ve kazancınızı analiz edin.')}</Text>
                </div>
                <Button color="brand" leftSection={<IconPlus size={16} />} onClick={() => navigate('/add-tour')}>
                    {t('dashboard.addTour')}
                </Button>
            </Group>

            {/* Eyleme Yönelik Karşılama Ekranı */}
            <TodayTasks tours={tours} />

            {/* Modüler İstatistik Bölümü — Veri parent'tan geliyor */}
            <DashboardStats tours={tours} />

            <Card withBorder shadow="sm" radius="md" p="0">
                <Tabs defaultValue="overview" color="brand">
                    <Tabs.List px="md" pt="md">
                        <Tabs.Tab value="overview" leftSection={<IconCalendarEvent size={16} />}>{t('dashboard.tabCalendar', 'Takvim & Yoklama')}</Tabs.Tab>
                        <Tabs.Tab value="tours" leftSection={<IconBriefcase size={16} />}>{t('dashboard.tabTours', 'Yönetilen Turlar')}</Tabs.Tab>
                        <Tabs.Tab value="attendees" leftSection={<IconUsers size={16} />}>{t('dashboard.tabAttendees', 'Tüm Katılımcılar')}</Tabs.Tab>
                        <Tabs.Tab value="settings" leftSection={<IconSettings size={16} />}>{t('dashboard.tabSettings', 'Rehber Ayarları')}</Tabs.Tab>
                    </Tabs.List>

                    <Tabs.Panel value="overview" p="md">
                        <CalendarView tours={tours} />
                    </Tabs.Panel>

                    <Tabs.Panel value="tours" p="md">
                        <ToursTable tours={tours} setTours={setTours} />
                    </Tabs.Panel>

                    <Tabs.Panel value="attendees" p="md">
                        <AttendeesTable tours={tours} />
                    </Tabs.Panel>

                    <Tabs.Panel value="settings" p="md">
                        {fetchingSettings ? (
                            <Center py="xl"><Loader color="brand" variant="dots" /></Center>
                        ) : (
                            <form onSubmit={handleSaveSettings}>
                                <Stack gap="md" style={{ maxWidth: 600, margin: '0 auto' }}>
                                    <ImageUpload 
                                        label={t('organizer.profilePicture', 'Profil Fotoğrafı')}
                                        description={t('organizer.profilePictureDesc', 'Profiliniz için bir profil resmi yükleyin.')}
                                        initialUrls={guideProfilePicture ? [guideProfilePicture] : []}
                                        onUploadSuccess={(urls) => setGuideProfilePicture(urls[0] || '')}
                                    />
                                    <TextInput 
                                        label={t('profile.nameLabel', 'Ad Soyad / Firma Adı')} 
                                        required 
                                        value={guideName} 
                                        onChange={(e) => setGuideName(e.currentTarget.value)} 
                                        radius="md"
                                    />
                                    <TextInput 
                                        label={t('profile.emailLabel', 'E-posta Adresi')} 
                                        required 
                                        type="email"
                                        value={guideEmail} 
                                        onChange={(e) => setGuideEmail(e.currentTarget.value)} 
                                        radius="md"
                                    />
                                    <TextInput 
                                        label={t('profile.phoneLabel', 'Telefon Numarası')} 
                                        value={guidePhone} 
                                        onChange={(e) => setGuidePhone(e.currentTarget.value)} 
                                        radius="md"
                                    />
                                    <Textarea 
                                        label={t('guide-page.bio', 'Hakkında / Biyografi')} 
                                        value={guideBio} 
                                        onChange={(e) => setGuideBio(e.currentTarget.value)} 
                                        minRows={4}
                                        radius="md"
                                    />
                                    <MultiSelect
                                        label={t('organizer.spokenLanguages', 'Konuştuğunuz Diller')}
                                        placeholder={t('organizer.selectLanguages', 'Dilleri seçin')}
                                        data={languages}
                                        searchable
                                        value={guideLanguages}
                                        onChange={setGuideLanguages}
                                        radius="md"
                                    />
                                    <Select 
                                        label={t('dashboard.guideType', 'Rehber Tipi')}
                                        value={guideType}
                                        onChange={(val) => setGuideType(val || 'TourGuide')}
                                        data={[
                                            { value: 'TourGuide', label: t('dashboard.tourGuide', 'Bireysel Rehber') },
                                            { value: 'TourCompany', label: t('dashboard.tourCompany', 'Tur Şirketi') }
                                        ]}
                                        radius="md"
                                    />
                                    <PasswordInput 
                                        label={t('profile.newPasswordLabel', 'Yeni Şifre')} 
                                        placeholder={t('profile.newPasswordPlaceholder', 'Değiştirmek istemiyorsanız boş bırakın')} 
                                        value={guidePassword} 
                                        onChange={(e) => setGuidePassword(e.currentTarget.value)} 
                                        radius="md"
                                    />
                                    <Button 
                                        type="submit" 
                                        color="brand" 
                                        loading={savingSettings}
                                        radius="md" 
                                        mt="md"
                                    >
                                        {t('dashboard.saveSettings', 'Değişiklikleri Kaydet')}
                                    </Button>
                                </Stack>
                            </form>
                        )}
                    </Tabs.Panel>
                </Tabs>
            </Card>
        </Container>
    );
}
