import { Table, Badge, Button, Text, Center, Loader, Alert } from '@mantine/core';
import { IconCheck, IconAlertCircle } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';

interface AttendeesTableProps {
    tours: any[];
}

export function AttendeesTable({ tours }: AttendeesTableProps) {
    const { t } = useTranslation();
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchAllReservations = async () => {
            try {
                const allReservations: any[] = [];
                for (const tour of tours) {
                    try {
                        const response = await api.get(`/reservations/by-tour/${tour.id}`, {
                            params: { pageSize: 100 } // Rehber panelinde tüm katılımcıları görmek isteyebiliriz
                        });
                        const data = response.data.items.map((r: any) => ({
                            ...r,
                            tourTitle: tour.title,
                        }));
                        allReservations.push(...data);
                    } catch {
                        // Tek bir tur hata verirse diğerlerine devam et
                    }
                }
                setReservations(allReservations);
            } catch (err) {
                setError(t('dashboard.errorAttendeesLoading', "Katılımcılar yüklenirken bir hata oluştu."));
            } finally {
                setLoading(false);
            }
        };

        if (tours.length > 0) {
            fetchAllReservations();
        } else {
            setLoading(false);
        }
    }, [tours]);

    const handleApprove = async (reservationId: string, customerName: string) => {
        try {
            await api.put(`/reservations/${reservationId}/confirm`);
            setReservations(prev => prev.map(r =>
                r.id === reservationId ? { ...r, status: 1 } : r
            ));
            notifications.show({
                title: t('dashboard.reservationApproved', 'Rezervasyon Onaylandı'),
                message: t('dashboard.reservationApprovedDesc', { name: customerName || 'Müşteri', defaultValue: `${customerName || 'Müşteri'} adlı müşterinin rezervasyonu başarıyla onaylandı.` }),
                color: 'green',
                icon: <IconCheck size={16} />,
            });
        } catch {
            notifications.show({ title: t('tour.error', 'Hata'), message: t('dashboard.errorApprove', 'Onaylama sırasında bir hata oluştu.'), color: 'red' });
        }
    };

    const getStatusLabel = (status: number) => {
        switch (status) {
            case 0: return t('dashboard.pending', 'Beklemede');
            case 1: return t('dashboard.confirmed', 'Onaylandı');
            case 2: return t('dashboard.cancelled', 'İptal Edildi');
            default: return t('dashboard.unknown', 'Bilinmiyor');
        }
    };

    const getStatusColor = (status: number) => {
        switch (status) {
            case 0: return 'orange';
            case 1: return 'green';
            case 2: return 'red';
            default: return 'gray';
        }
    };

    if (loading) {
        return <Center py="xl"><Loader color="brand" variant="dots" /></Center>;
    }

    if (error) {
        return <Alert icon={<IconAlertCircle size={16} />} title={t('tour.error', 'Hata')} color="red">{error}</Alert>;
    }

    if (reservations.length === 0) {
        return <Text ta="center" c="dimmed" py="xl">{t('dashboard.noAttendeesYet', 'Henüz bir katılımcı bulunmuyor.')}</Text>;
    }

    return (
        <Table.ScrollContainer minWidth={800}>
            <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>{t('dashboard.reservationId', 'Rezervasyon ID')}</Table.Th>
                        <Table.Th>{t('dashboard.tour', 'Tur')}</Table.Th>
                        <Table.Th>{t('dashboard.participants', 'Kişi Sayısı')}</Table.Th>
                        <Table.Th>{t('dashboard.date', 'Tarih')}</Table.Th>
                        <Table.Th>{t('dashboard.status', 'Durum')}</Table.Th>
                        <Table.Th />
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {reservations.map((att) => (
                        <Table.Tr key={att.id}>
                            <Table.Td><Text size="sm" c="dimmed">{att.id?.substring(0, 8)}...</Text></Table.Td>
                            <Table.Td fw={500}>{att.tourTitle}</Table.Td>
                            <Table.Td>{t('profile.peopleCount', { count: att.numberOfParticipants || 1, defaultValue: `${att.numberOfParticipants || 1} Kişi` })}</Table.Td>
                            <Table.Td>{new Date(att.createdAt).toLocaleDateString(t('tour.locale', 'tr-TR'))}</Table.Td>
                            <Table.Td>
                                <Badge color={getStatusColor(att.status)} variant="dot">
                                    {getStatusLabel(att.status)}
                                </Badge>
                            </Table.Td>
                            <Table.Td>
                                {att.status === 0 && (
                                    <Button onClick={() => handleApprove(att.id, att.customer?.name)} size="compact-xs" color="teal" variant="light" leftSection={<IconCheck size={14} />}>{t('dashboard.approve', 'Onayla')}</Button>
                                )}
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </Table.ScrollContainer>
    );
}
