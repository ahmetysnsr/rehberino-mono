import { Container, Title, Tabs, Card, Group, Button, TextInput, Textarea, SimpleGrid, NumberInput, Select, Table, Badge, Text, Switch, Loader, Center, rem, Box } from '@mantine/core';
import { IconSettings, IconUsers, IconChartBar, IconDeviceFloppy, IconArrowLeft, IconMapPin, IconCurrencyLira, IconCalendar, IconCheck } from '@tabler/icons-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { useForm } from '@mantine/form';

import { ImageUpload } from '../components/ImageUpload';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function ManageTourDetail() {
    useDocumentMetadata({
        titleKey: 'seo.manage_tour_title',
        descKey: 'seo.manage_tour_desc',
    });

    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [reservations, setReservations] = useState<any[]>([]);

    const form = useForm({
        initialValues: {
            title: '',
            location: '',
            price: 0,
            capacity: 0,
            description: '',
            startDate: '',
            endDate: '',
            isActive: true,
            category: null as string | null,
            imageURLs: [] as string[],
        },
        validate: {
            title: (value) => (value.length < 10 ? t('manageTour.titleMinLengthError', 'Tur başlığı en az 10 karakter olmalıdır.') : null),
            location: (value) => (value.length < 3 ? t('manageTour.locationMinLengthError', 'Lütfen geçerli bir lokasyon giriniz.') : null),
            price: (value) => (value < 50 ? t('manageTour.priceMinError', 'Fiyat en az 50₺ olmalıdır.') : null),
            capacity: (value) => (value < 1 ? t('manageTour.capacityMinError', 'Kapasite en az 1 kişi olmalıdır.') : null),
            description: (value) => (value.length < 50 ? t('manageTour.descriptionMinLengthError', 'Lütfen en az 50 karakterlik detaylı bir açıklama yazın.') : null),
            startDate: (value) => (!value ? t('manageTour.startDateRequired', 'Başlangıç tarihi zorunludur.') : null),
            category: (value) => (!value ? t('manageTour.categoryRequired', 'Kategori seçimi zorunludur.') : null),
        },
    });

    const fetchReservations = async () => {
        if (!id) return;
        try {
            const response = await api.get(`/reservations/by-tour/${id}`);
            setReservations(response.data.items || []);
        } catch {
            // Sessizce hata yut
        }
    };

    const handleConfirmReservation = async (reservationId: string) => {
        try {
            await api.put(`/reservations/${reservationId}/confirm`);
            notifications.show({
                title: t('tour.success', 'Başarılı'),
                message: t('manageTour.reservationConfirmed', 'Rezervasyon onaylandı.'),
                color: 'green',
                icon: <IconCheck size={16} />,
            });
            fetchReservations();
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('manageTour.errorConfirming', 'Rezervasyon onaylanamadı.'),
                color: 'red'
            });
        }
    };

    const handleCancelReservation = async (reservationId: string) => {
        try {
            await api.put(`/reservations/${reservationId}/cancel`);
            notifications.show({
                title: t('tour.success', 'Başarılı'),
                message: t('manageTour.reservationCancelled', 'Rezervasyon iptal edildi.'),
                color: 'teal',
                icon: <IconCheck size={16} />,
            });
            fetchReservations();
        } catch (error) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('manageTour.errorCancelling', 'Rezervasyon iptal edilemedi.'),
                color: 'red'
            });
        }
    };

    useEffect(() => {
        const fetchTour = async () => {
            try {
                const response = await api.get(`/tours/${id}`);
                const data = response.data;
                form.setValues({
                    title: data.title,
                    location: data.location,
                    price: data.price,
                    capacity: data.capacity,
                    description: data.description,
                    isActive: data.isActive,
                    category: data.category != null ? String(data.category) : null,
                    startDate: data.startDate ? new Date(data.startDate).toISOString().split('T')[0] : '',
                    endDate: data.endDate ? new Date(data.endDate).toISOString().split('T')[0] : '',
                    imageURLs: data.imageURLs || [],
                });
            } catch (error) {
                notifications.show({ title: t('tour.error', 'Hata'), message: t('manageTour.errorLoading', 'Tur bilgileri yüklenemedi.'), color: 'red' });
            } finally {
                setLoading(false);
            }
        };

        fetchTour();
        fetchReservations();
    }, [id]);

    const handleSave = async (values: typeof form.values) => {
        setSaving(true);
        try {
            await api.put('/tours', {
                id,
                ...values,
                price: Number(values.price),
                capacity: Number(values.capacity),
                startDate: new Date(values.startDate).toISOString(),
                endDate: values.endDate ? new Date(values.endDate).toISOString() : null,
                category: values.category != null ? Number(values.category) : null
            });

            notifications.show({
                title: t('tour.success', 'Başarılı'),
                message: t('manageTour.successSave', 'Tur bilgileri güncellendi.'),
                color: 'teal',
                icon: <IconCheck size={16} />,
            });
        } catch (error) {
            notifications.show({ title: t('tour.error', 'Hata'), message: t('manageTour.errorSave', 'Güncelleme yapılamadı.'), color: 'red' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Center py="xl"><Loader color="brand" variant="dots" /></Center>;

    return (
        <Container size="xl" py="xl">
            <Group mb="lg">
                <Button variant="subtle" color="gray" leftSection={<IconArrowLeft size={16} />} onClick={() => navigate('/guide-dashboard')}>
                    {t('dashboard.backToDashboard')}
                </Button>
            </Group>

            <form onSubmit={form.onSubmit(handleSave)}>
                <Group justify="space-between" align="flex-end" mb="xl">
                    <div>
                        <Title order={2}>{form.values.title || t('dashboard.tourManagement')}</Title>
                        <Text c="dimmed">{t('manageTour.subtitle', { id: id, defaultValue: `Tur ID: ${id} • Detayları ve katılımcıları yönetin.` })}</Text>
                    </div>
                    <Button color="brand" leftSection={<IconDeviceFloppy size={16} />} loading={saving} type="submit">
                        {t('dashboard.saveChanges')}
                    </Button>
                </Group>

                <Card withBorder shadow="sm" radius="md" p="0">
                    <Tabs defaultValue="general" color="brand">
                        <Tabs.List px="md" pt="md">
                            <Tabs.Tab value="general" leftSection={<IconSettings size={16} />}>{t('dashboard.generalInfo')}</Tabs.Tab>
                            <Tabs.Tab value="attendees" leftSection={<IconUsers size={16} />}>{t('dashboard.attendees')} ({reservations.length})</Tabs.Tab>
                            <Tabs.Tab value="reports" leftSection={<IconChartBar size={16} />}>{t('dashboard.reports')}</Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value="general" p="md">
                            <Group justify="flex-end" mb="md">
                                <Switch 
                                    label={t('manageTour.isActive', "Tur Yayında / Aktif")} 
                                    color="teal"
                                    {...form.getInputProps('isActive', { type: 'checkbox' })}
                                />
                            </Group>

                            <Box mb="xl">
                            <ImageUpload 
                                label={t('manageTour.tourImages', 'Tur Resimleri')}
                                description={t('manageTour.tourImagesDesc', 'Turun resimlerini buradan yönetebilirsiniz. İlk resim kapak fotoğrafı olarak kullanılacaktır.')}
                                initialUrls={form.values.imageURLs}
                                onUploadSuccess={(urls) => form.setFieldValue('imageURLs', urls)}
                            />
                        </Box>

                        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                                <TextInput label={t('manageTour.tourTitle', "Tur Başlığı")} required {...form.getInputProps('title')} />
                                <TextInput label={t('manageTour.location', "Lokasyon")} leftSection={<IconMapPin size={16} />} required {...form.getInputProps('location')} />
                            </SimpleGrid>

                            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt="md">
                                <TextInput type="date" label={t('manageTour.startDate', "Başlangıç Tarihi")} required leftSection={<IconCalendar size={16} />} {...form.getInputProps('startDate')} />
                                <TextInput type="date" label={t('manageTour.endDate', "Bitiş Tarihi")} leftSection={<IconCalendar size={16} />} {...form.getInputProps('endDate')} />
                            </SimpleGrid>

                            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt="md">
                                <NumberInput label={t('manageTour.price', "Fiyat (₺)")} leftSection={<IconCurrencyLira size={16} />} min={0} required {...form.getInputProps('price')} />
                                <NumberInput label={t('manageTour.capacity', "Kapasite")} leftSection={<IconUsers size={16} />} min={1} required {...form.getInputProps('capacity')} />
                            </SimpleGrid>

                            <Textarea label={t('manageTour.description', "Tur Açıklaması")} mt="md" minRows={4} required {...form.getInputProps('description')} />

                            <Select
                                mt="md"
                                label={t('manageTour.category', "Tur Kategorisi")}
                                data={[
                                    { value: '0', label: t('categories.culture') },
                                    { value: '1', label: t('categories.history') },
                                    { value: '2', label: t('categories.adventure') },
                                    { value: '3', label: t('categories.sea') },
                                    { value: '4', label: t('categories.food') },
                                    { value: '5', label: t('categories.nature') },
                                ]}
                                {...form.getInputProps('category')}
                            />
                        </Tabs.Panel>

                        <Tabs.Panel value="attendees" p="md">
                            {reservations.length > 0 ? (
                            <Table striped highlightOnHover verticalSpacing="sm">
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>{t('dashboard.reservationId', 'Rezervasyon ID')}</Table.Th>
                                        <Table.Th>{t('dashboard.customerName', 'Müşteri Adı')}</Table.Th>
                                        <Table.Th>{t('dashboard.contact', 'İletişim')}</Table.Th>
                                        <Table.Th>{t('dashboard.participants', 'Katılımcılar')}</Table.Th>
                                        <Table.Th>{t('dashboard.date', 'Tarih')}</Table.Th>
                                        <Table.Th>{t('dashboard.status', 'Durum')}</Table.Th>
                                        <Table.Th style={{ width: '180px' }}>{t('dashboard.actions', 'İşlemler')}</Table.Th>
                                    </Table.Tr>
                                </Table.Thead>
                                <Table.Tbody>
                                    {reservations.map((att: any) => (
                                        <Table.Tr key={att.id}>
                                            <Table.Td><Text size="sm" c="dimmed">{att.id?.substring(0, 8)}...</Text></Table.Td>
                                            <Table.Td>
                                                <Text size="sm" fw={500}>{att.customer?.name || '-'}</Text>
                                            </Table.Td>
                                            <Table.Td>
                                                <Text size="xs">{att.customer?.email || '-'}</Text>
                                                <Text size="xs" c="dimmed">{att.customer?.phoneNumber || '-'}</Text>
                                            </Table.Td>
                                            <Table.Td>{t('profile.peopleCount', { count: att.numberOfParticipants || 1, defaultValue: `${att.numberOfParticipants || 1} Kişi` })}</Table.Td>
                                            <Table.Td>{new Date(att.createdAt).toLocaleDateString()}</Table.Td>
                                            <Table.Td>
                                                <Badge color={att.status === 1 ? 'green' : att.status === 0 ? 'orange' : 'red'} variant="dot">
                                                    {att.status === 0 ? t('dashboard.pending') : att.status === 1 ? t('dashboard.confirmed') : t('dashboard.cancelled')}
                                                </Badge>
                                            </Table.Td>
                                            <Table.Td>
                                                {att.status === 0 && (
                                                    <Group gap="xs">
                                                        <Button size="xs" variant="light" color="green" onClick={() => handleConfirmReservation(att.id)}>
                                                            {t('dashboard.approve', 'Onayla')}
                                                        </Button>
                                                        <Button size="xs" variant="light" color="red" onClick={() => handleCancelReservation(att.id)}>
                                                            {t('dashboard.reject', 'İptal Et')}
                                                        </Button>
                                                    </Group>
                                                )}
                                                {att.status === 1 && (
                                                    <Button size="xs" variant="subtle" color="red" onClick={() => handleCancelReservation(att.id)}>
                                                        {t('dashboard.cancel', 'İptal Et')}
                                                    </Button>
                                                )}
                                            </Table.Td>
                                        </Table.Tr>
                                    ))}
                                </Table.Tbody>
                            </Table>
                            ) : (
                                <Text ta="center" c="dimmed" py="xl">{t('dashboard.noAttendees')}</Text>
                            )}
                        </Tabs.Panel>

                        <Tabs.Panel value="reports" p="xl">
                            <Title order={4} mb="lg">{t('dashboard.reports')}</Title>
                            <Text c="dimmed" ta="center" py="xl">
                                {t('manageTour.reportsComingSoon', 'Detaylı satış raporları ve gelir analizleri yakında eklenecektir.')}
                            </Text>
                        </Tabs.Panel>
                    </Tabs>
                </Card>
            </form>
        </Container>
    );
}
