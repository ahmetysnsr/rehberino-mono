import { useState, useEffect } from 'react';
import { Popover, ActionIcon, Indicator, Text, Box, Group, Stack, ScrollArea, Divider, UnstyledButton, Button } from '@mantine/core';
import { IconBell, IconInfoCircle, IconAlertTriangle, IconCheck, IconX, IconCircleDot } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { notifications as mantineNotifications } from '@mantine/notifications';
import { HubConnectionBuilder } from '@microsoft/signalr';
import api from '../../services/api';

// Helper to determine SignalR Hub URL based on API URL configuration
const getHubUrl = () => {
    if (import.meta.env.VITE_HUB_URL) {
        return import.meta.env.VITE_HUB_URL;
    }
    const apiBase = import.meta.env.VITE_API_URL || '';
    const cleanBase = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase;
    if (cleanBase.endsWith('/api')) {
        return cleanBase.slice(0, -4) + '/hubs/notification';
    }
    return (import.meta.env.PROD ? '/hubs/notification' : 'https://localhost:7188/hubs/notification');
};

// Helper to dynamically translate backend notifications to the current language
const getTranslatedMessage = (message: string, t: any): string => {
    // 1. Confirm Reservation
    let match = message.match(/'(.+)' turuna yaptığınız rezervasyon onaylandı\.?/);
    if (match) {
        return t('notifications.approvedReservationMsg', { tourTitle: match[1] });
    }

    // 2. Cancel Reservation (by customer)
    match = message.match(/'(.+)' turuna yapılan bir rezervasyon müşteri tarafından iptal edildi\.?/);
    if (match) {
        return t('notifications.cancelledByCustomerMsg', { tourTitle: match[1] });
    }

    // 3. Cancel Reservation (by organizer)
    match = message.match(/'(.+)' turuna yaptığınız rezervasyon iptal edildi\.?/);
    if (match) {
        return t('notifications.cancelledByOrganizerMsg', { tourTitle: match[1] });
    }

    // 4. Delete Tour
    match = message.match(/Katılacağınız '(.+)' turu rehber\/organizatör tarafından iptal edildi\.?/);
    if (match) {
        return t('notifications.tourDeletedMsg', { tourTitle: match[1] });
    }

    // 5. Test Info
    if (message.includes("Bilgi: Sistem güncellemeleri tamamlandı.")) {
        return t('notifications.testInfo');
    }

    // 6. Test Warning
    if (message.includes("Uyarı: Lütfen profil bilgilerinizi eksiksiz doldurun.")) {
        return t('notifications.testWarning');
    }

    // 7. Test Success
    if (message.includes("Başarılı: Profil fotoğrafınız yüklendi.")) {
        return t('notifications.testSuccess');
    }

    // 8. Test Error
    if (message.includes("Hata: Sunucu bağlantısı kesildi, yeniden deneniyor.")) {
        return t('notifications.testError');
    }

    // 9. Test ComingReservation
    match = message.match(/Yaklaşan Rezervasyon: '(.+)' rezervasyonunuza 24 saat kaldı\./);
    if (match) {
        return t('notifications.testComingReservation', { tourTitle: match[1] });
    }

    // Fallback
    return message;
};

// Define NotificationDto interface matching the backend
interface NotificationDto {
    id: string;
    message: string;
    type: number; // NotificationType enum
    toId: string;
    isRead: boolean;
    createdDate: string;
}

const NotificationType = {
    Info: 0,
    Warning: 1,
    Success: 2,
    Error: 3,
    ComingReservation: 4,
    ApprovedReservation: 5,
    RejectedReservation: 6,
};

const getNotificationIcon = (type: number) => {
    switch (type) {
        case NotificationType.Success:
        case NotificationType.ApprovedReservation:
            return <IconCheck size={16} color="var(--mantine-color-green-filled)" />;
        case NotificationType.Warning:
        case NotificationType.ComingReservation:
            return <IconAlertTriangle size={16} color="var(--mantine-color-orange-filled)" />;
        case NotificationType.Error:
        case NotificationType.RejectedReservation:
            return <IconX size={16} color="var(--mantine-color-red-filled)" />;
        default:
            return <IconInfoCircle size={16} color="var(--mantine-color-blue-filled)" />;
    }
};

export function NotificationMenu() {
    const { t, i18n } = useTranslation();
    const [notifications, setNotifications] = useState<NotificationDto[]>([]);
    const [opened, setOpened] = useState(false);
    const [connection, setConnection] = useState<any>(null);

    const fetchNotifications = async () => {
        try {
            const response = await api.get<NotificationDto[]>('/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.log('Backend notification API failed or not implemented yet.', error);
            setNotifications([]);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setNotifications([]);
            return;
        }

        let conn: any = null;
        let isMounted = true;
        let fallbackInterval: any = null;

        const startSignalR = async () => {
            try {
                const hubUrl = getHubUrl();
                conn = new HubConnectionBuilder()
                    .withUrl(hubUrl, {
                        accessTokenFactory: () => token
                    })
                    .withAutomaticReconnect()
                    .build();

                // Bind strongly-typed event listeners matching backend
                conn.on('ReceiveNotificationHistory', (history: NotificationDto[]) => {
                    if (isMounted) {
                        setNotifications(history);
                        if (fallbackInterval) {
                            clearInterval(fallbackInterval);
                            fallbackInterval = null;
                        }
                    }
                });

                conn.on('ReceiveNotification', (newNotification: NotificationDto) => {
                    if (isMounted) {
                        setNotifications((prev) => {
                            if (prev.some((n) => n.id === newNotification.id)) return prev;
                            return [newNotification, ...prev];
                        });

                        // Show a beautiful notification toast using Mantine
                        mantineNotifications.show({
                            title: t('notifications.newTitle', 'Yeni Bildirim'),
                            message: getTranslatedMessage(newNotification.message, t),
                            color: 'brand',
                            autoClose: 5000,
                        });
                    }
                });

                await conn.start();
                if (isMounted) {
                    setConnection(conn);
                }
                console.log('SignalR connected successfully to Notification Hub.');
            } catch (err) {
                console.warn('SignalR connection failed. Starting HTTP polling fallback.', err);
                if (isMounted) {
                    fetchNotifications();
                    // Fall back to HTTP polling every 30 seconds
                    fallbackInterval = setInterval(fetchNotifications, 30000);
                }
            }
        };

        startSignalR();

        return () => {
            isMounted = false;
            setConnection(null);
            if (conn) {
                conn.stop();
            }
            if (fallbackInterval) {
                clearInterval(fallbackInterval);
            }
        };
    }, [t]);

    const markAsRead = async (id: string) => {
        if (connection && connection.state === 'Connected') {
            try {
                // Call the Hub method we defined on the backend
                await connection.invoke('MarkAsRead', id);
            } catch (error) {
                console.warn('Failed to mark notification as read via SignalR. Falling back to REST API.', error);
                try {
                    await api.put(`/notifications/${id}/read`);
                } catch (apiErr) {
                    console.error('REST API fallback failed too.', apiErr);
                }
            }
        } else {
            try {
                await api.put(`/notifications/${id}/read`);
            } catch (error) {
                console.log(`Failed to update notification ${id} in backend via REST API.`, error);
            }
        }

        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
    };

    const markAllAsRead = async () => {
        if (connection && connection.state === 'Connected') {
            try {
                // Call the Hub method we defined on the backend
                await connection.invoke('MarkAllAsRead');
            } catch (error) {
                console.warn('Failed to mark all notifications as read via SignalR. Falling back to REST API.', error);
                try {
                    await api.post('/notifications/read-all');
                } catch (apiErr) {
                    console.error('REST API fallback failed too.', apiErr);
                }
            }
        } else {
            try {
                await api.post('/notifications/read-all');
            } catch (error) {
                console.log('Failed to mark all as read in backend via REST API.', error);
            }
        }

        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        
        if (diffMins < 60) {
            return t('notifications.minutesAgo', '{{count}} dk önce', { count: diffMins });
        } else if (diffHours < 24) {
            return t('notifications.hoursAgo', '{{count}} sa önce', { count: diffHours });
        } else {
            return date.toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'tr-TR', { day: 'numeric', month: 'short' });
        }
    };

    return (
        <Popover opened={opened} onChange={setOpened} position="bottom-end" withArrow shadow="md" width={320}>
            <Popover.Target>
                <div>
                    <Indicator label={unreadCount > 0 ? unreadCount : undefined} size={16} offset={2} color="red" disabled={unreadCount === 0}>
                        <ActionIcon 
                            variant="subtle" 
                            color="gray" 
                            size="lg" 
                            radius="xl"
                            onClick={() => setOpened((o) => !o)}
                        >
                            <IconBell size={22} stroke={1.5} />
                        </ActionIcon>
                    </Indicator>
                </div>
            </Popover.Target>

            <Popover.Dropdown p={0}>
                <Box p="sm">
                    <Group justify="space-between" align="center">
                        <Text fw={700} size="sm">{t('notifications.title', 'Bildirimler')}</Text>
                        {unreadCount > 0 && (
                            <Button variant="subtle" size="compact-xs" color="brand" onClick={markAllAsRead}>
                                {t('notifications.markAllRead', 'Tümünü okundu işaretle')}
                            </Button>
                        )}
                    </Group>
                </Box>
                <Divider />

                <ScrollArea.Autosize mah={350}>
                    {notifications.length === 0 ? (
                        <Box py="xl" ta="center">
                            <Text size="xs" c="dimmed">{t('notifications.empty', 'Henüz bildiriminiz yok.')}</Text>
                        </Box>
                    ) : (
                        <Stack gap={0}>
                            {notifications.map((notification) => (
                                <UnstyledButton
                                    key={notification.id}
                                    onClick={() => markAsRead(notification.id)}
                                    style={{
                                        display: 'block',
                                        width: '100%',
                                        padding: '12px 16px',
                                        backgroundColor: notification.isRead ? 'transparent' : 'var(--mantine-color-brand-light)',
                                        borderBottom: '1px solid var(--mantine-color-default-border)',
                                        transition: 'background-color 0.15s ease',
                                    }}
                                    className="notification-item-hover"
                                >
                                    <Group align="flex-start" gap="sm" wrap="nowrap">
                                        <Box mt={2}>
                                            {getNotificationIcon(notification.type)}
                                        </Box>
                                        <Box style={{ flex: 1 }}>
                                            <Text size="xs" fw={notification.isRead ? 400 : 600} c="var(--mantine-color-text)">
                                                {getTranslatedMessage(notification.message, t)}
                                            </Text>
                                            <Text size="10px" c="dimmed" mt={4}>
                                                {formatDate(notification.createdDate)}
                                            </Text>
                                        </Box>
                                        {!notification.isRead && (
                                            <Box mt={4}>
                                                <IconCircleDot size={10} color="var(--brand-primary)" fill="var(--brand-primary)" />
                                            </Box>
                                        )}
                                    </Group>
                                </UnstyledButton>
                            ))}
                        </Stack>
                    )}
                </ScrollArea.Autosize>
            </Popover.Dropdown>
        </Popover>
    );
}
