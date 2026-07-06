import { Table, Badge, ActionIcon, Group, Text } from '@mantine/core';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';

interface ToursTableProps {
    tours: any[];
    setTours: (tours: any[]) => void;
}

export function ToursTable({ tours, setTours }: ToursTableProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleDelete = async (tourId: string) => {
        if (!window.confirm(t('dashboard.confirmDelete', 'Bu turu silmek istediğinize emin misiniz?'))) return;

        try {
            await api.delete(`/tours/${tourId}`);
            setTours(tours.filter(t => t.id !== tourId));
            notifications.show({ title: t('tour.success', 'Başarılı'), message: t('dashboard.tourDeleted', 'Tur silindi.'), color: 'teal' });
        } catch (error) {
            notifications.show({ title: t('tour.error', 'Hata'), message: t('dashboard.deleteFailed', 'Tur silinemedi.'), color: 'red' });
        }
    };

    if (tours.length === 0) {
        return <Text ta="center" c="dimmed" py="xl">{t('dashboard.noToursYet', 'Henüz bir tur oluşturmadınız.')}</Text>;
    }

    return (
        <Table.ScrollContainer minWidth={800}>
            <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
                <Table.Tr>
                    <Table.Th>{t('manageTour.tourTitle', 'Tur Adı')}</Table.Th>
                    <Table.Th>{t('dashboard.time', 'Zaman')}</Table.Th>
                    <Table.Th>{t('manageTour.capacity', 'Kapasite')}</Table.Th>
                    <Table.Th>{t('manageTour.price', 'Fiyat')}</Table.Th>
                    <Table.Th>{t('dashboard.status', 'Durum')}</Table.Th>
                    <Table.Th />
                </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
                {tours.map((tour) => (
                    <Table.Tr key={tour.id}>
                        <Table.Td fw={500}>{tour.title}</Table.Td>
                        <Table.Td>{new Date(tour.startDate).toLocaleDateString(t('tour.locale', 'tr-TR'))} - {tour.endDate ? new Date(tour.endDate).toLocaleDateString(t('tour.locale', 'tr-TR')) : t('dashboard.notSpecified', 'Belirtilmedi')}</Table.Td>
                        <Table.Td>{tour.bookedCount || 0}/{tour.capacity || 0}</Table.Td>
                        <Table.Td>₺{tour.price}</Table.Td>
                        <Table.Td>
                            <Badge color={tour.isActive ? 'teal' : 'gray'} variant="light">
                                {tour.isActive ? t('dashboard.active', 'Aktif') : t('dashboard.inactive', 'Pasif')}
                            </Badge>
                        </Table.Td>
                        <Table.Td>
                            <Group gap={8} justify="flex-end">
                                <ActionIcon variant="light" color="blue" onClick={() => navigate(`/manage-tour/${tour.id}`)}>
                                    <IconEdit size={16} />
                                </ActionIcon>
                                <ActionIcon variant="light" color="red" onClick={() => handleDelete(tour.id)}>
                                    <IconTrash size={16} />
                                </ActionIcon>
                            </Group>
                        </Table.Td>
                    </Table.Tr>
                ))}
            </Table.Tbody>
            </Table>
        </Table.ScrollContainer>
    );
}
