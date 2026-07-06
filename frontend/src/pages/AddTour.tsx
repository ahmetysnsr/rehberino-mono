import { Container, Title, TextInput, Textarea, NumberInput, Button, Paper, SimpleGrid, Select, Group, rem, Text, Box } from '@mantine/core';
import { IconUpload, IconMapPin, IconCheck, IconCalendar, IconUsers, IconCurrencyDollar } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from '@mantine/form';
import { useTranslation } from 'react-i18next';

import { ImageUpload } from '../components/ImageUpload';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function AddTour() {
    useDocumentMetadata({
        titleKey: 'seo.add_tour_title',
        descKey: 'seo.add_tour_desc',
    });

    const navigate = useNavigate();
    const { userId } = useAuth();
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            title: '',
            location: '',
            price: 500,
            capacity: 10,
            description: '',
            startDate: '',
            endDate: '',
            category: null as string | null,
            imageURLs: [] as string[],
        },
        validate: {
            title: (value) => (value.length < 10 ? t('manageTour.titleMinLengthError', 'Tur başlığı en az 10 karakter olmalıdır.') : null),
            location: (value) => (value.length < 3 ? t('manageTour.locationMinLengthError', 'Lütfen geçerli bir lokasyon giriniz.') : null),
            price: (value) => (value < 50 ? t('manageTour.priceMinError', 'Fiyat en az 50₺ olmalıdır.') : null),
            capacity: (value) => (value < 1 ? t('manageTour.capacityMinError', 'Kapasite en az 1 kişi olmalıdır.') : null),
            description: (value) => (value.length < 50 ? t('manageTour.descriptionMinLengthError', 'Lütfen en az 50 karakterlik detaylı bir açıklama yazın.') : null),
            startDate: (value) => {
                if (!value) return t('manageTour.startDateRequired', 'Başlangıç tarihi zorunludur.');
                const date = new Date(value);
                const now = new Date();
                now.setHours(0, 0, 0, 0);
                return date < now ? t('addTour.startDateInPast', 'Geçmiş bir tarihe tur düzenleyemezsiniz.') : null;
            },
            endDate: (value, values) => {
                if (value && values.startDate && new Date(value) < new Date(values.startDate)) {
                    return t('addTour.endDateBeforeStartDate', 'Bitiş tarihi başlangıç tarihinden önce olamaz.');
                }
                return null;
            },
            category: (value) => (!value ? t('addTour.selectCategory', 'Lütfen bir kategori seçiniz.') : null),
        },
    });

    const handleSubmit = async (values: typeof form.values) => {
        if (!userId) {
            notifications.show({ title: t('tour.error', 'Hata'), message: t('addTour.loginRequired', 'Oturum açmanız gerekiyor.'), color: 'red' });
            return;
        }

        setLoading(true);
        try {
            await api.post('/tours', {
                ...values,
                price: Number(values.price),
                capacity: Number(values.capacity),
                startDate: new Date(values.startDate).toISOString(),
                endDate: values.endDate ? new Date(values.endDate).toISOString() : null,
                organizerId: userId,
                category: Number(values.category)
            });

            notifications.show({
                title: t('addTour.congrats', 'Tebrikler!'),
                message: t('addTour.successPublished', 'Turunuz başarıyla yayınlandı.'),
                color: 'teal',
                icon: <IconCheck size={16} />,
            });
            navigate('/guide-dashboard');
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata!'),
                message: t('addTour.errorPublish', 'Tur oluşturulurken bir problem oluştu.'),
                color: 'red',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container size="sm" py="xl">
            <Title order={2} ta="center" mb="lg">{t('addTour.title', 'Yeni Tur Oluştur')}</Title>
            <Text c="dimmed" ta="center" mb="xl">{t('addTour.subtitle', 'Rehberino ağına katılarak deneyiminizi binlerce gezginle paylaşın.')}</Text>

            <Paper withBorder shadow="md" p="xl" radius="md">
                <form onSubmit={form.onSubmit(handleSubmit)}>
                    <Box mb="xl">
                        <ImageUpload 
                            label={t('manageTour.tourImages', 'Tur Resimleri')}
                            description={t('addTour.tourImagesDesc', 'Turu temsil eden en fazla 5 adet yüksek kaliteli resim yükleyin. İlk resim kapak fotoğrafı olacaktır.')}
                            onUploadSuccess={(urls) => form.setFieldValue('imageURLs', urls)}
                        />
                    </Box>

                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                        <TextInput
                            label={t('manageTour.tourTitle', 'Tur Başlığı')}
                            placeholder={t('addTour.phTitle', 'Örn: Kapadokya Balon Turu')}
                            required
                            {...form.getInputProps('title')}
                        />
                        <TextInput
                            label={t('manageTour.location', 'Lokasyon')}
                            placeholder={t('addTour.phLocation', 'Örn: Nevşehir, Göreme')}
                            leftSection={<IconMapPin size={16} />}
                            required
                            {...form.getInputProps('location')}
                        />
                    </SimpleGrid>

                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt="md">
                        <TextInput
                            type="date"
                            label={t('manageTour.startDate', 'Başlangıç Tarihi')}
                            required
                            {...form.getInputProps('startDate')}
                            leftSection={<IconCalendar size={16} />}
                        />
                        <TextInput
                            type="date"
                            label={t('addTour.endDateOpt', 'Bitiş Tarihi (Opsiyonel)')}
                            {...form.getInputProps('endDate')}
                            leftSection={<IconCalendar size={16} />}
                        />
                    </SimpleGrid>

                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt="md">
                        <NumberInput
                            label={t('addTour.pricePerPerson', 'Kişi Başı Fiyat (₺)')}
                            placeholder={t('addTour.phPrice', 'Örn: 1500')}
                            leftSection={<IconCurrencyDollar size={16} />}
                            min={0}
                            required
                            {...form.getInputProps('price')}
                        />
                        <NumberInput
                            label={t('addTour.capacity', 'Kapasite (Kişi Sayısı)')}
                            placeholder={t('addTour.phCapacity', 'Örn: 15')}
                            leftSection={<IconUsers size={16} />}
                            min={1}
                            required
                            {...form.getInputProps('capacity')}
                        />
                    </SimpleGrid>

                    <Select
                        mt="md"
                        comboboxProps={{ withinPortal: true }}
                        data={[
                            { value: '0', label: t('categories.culture', 'Kültür') },
                            { value: '1', label: t('categories.history', 'Tarih') },
                            { value: '2', label: t('categories.adventure', 'Macera') },
                            { value: '3', label: t('categories.sea', 'Deniz') },
                            { value: '4', label: t('categories.food', 'Gastronomi') },
                            { value: '5', label: t('categories.nature', 'Doğa') },
                        ]}
                        placeholder={t('addTour.phCategory', 'Kategori Seçiniz')}
                        label={t('manageTour.category', 'Tur Kategorisi')}
                        required
                        {...form.getInputProps('category')}
                    />
                    <Textarea
                        label={t('manageTour.description', 'Tur Açıklaması')}
                        placeholder={t('addTour.phDescription', 'Misafirlerinizi ne gibi harika deneyimler bekliyor?')}
                        mt="md"
                        minRows={4}
                        required
                        {...form.getInputProps('description')}
                    />

                    <Group justify="flex-end" mt="xl">
                        <Button variant="default" onClick={() => navigate(-1)} disabled={loading}>{t('addTour.cancel', 'İptal')}</Button>
                        <Button type="submit" color="brand" leftSection={<IconUpload size={16} />} loading={loading}>{t('addTour.publish', 'Turu Yayınla')}</Button>
                    </Group>
                </form>
            </Paper>
        </Container>
    );
}
