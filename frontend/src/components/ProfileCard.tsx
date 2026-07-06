import { Avatar, Card, Group, Text, Badge, Stack, Divider, ThemeIcon, Box } from '@mantine/core';
import { IconStar, IconWorld, IconMail, IconPhone, IconCertificate } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

// Language flag helper
function getLanguageFlag(code: string): string {
    const cleanCode = code.trim().toLowerCase();
    switch (cleanCode) {
        case 'tr': return '🇹🇷';
        case 'en': return '🇬🇧';
        case 'de': return '🇩🇪';
        case 'fr': return '🇫🇷';
        case 'it': return '🇮🇹';
        case 'es': return '🇪🇸';
        case 'ru': return '🇷🇺';
        default: return '🏳️';
    }
}

export function ProfileCard({ guide }: { guide: any }) {
    const { t } = useTranslation();

    const name = guide?.name || guide?.Name || 'Rehber';
    const avatar = guide?.profilePictureUrl || guide?.profilePicture || (guide?.id?.toString().startsWith('guide') ? guide?.avatar : undefined);
    const averageRating = guide?.averageRating ?? guide?.AverageRating ?? 0;
    const isVerified = guide?.isVerified ?? guide?.IsVerified ?? true;
    
    // languages list
    const languages = guide?.languages || guide?.Languages || [];

    const displayRating = averageRating > 0 ? averageRating.toFixed(1) : 'Yeni';
    
    return (
        <Card 
            withBorder 
            padding="xl" 
            radius="lg"
            style={{
                boxShadow: '0 8px 30px rgba(0,0,0,0.05)',
                border: '1px solid var(--mantine-color-default-border)',
                backgroundColor: 'var(--mantine-color-body)',
                textAlign: 'center',
                overflow: 'visible'
            }}
        >
            {/* Avatar Section */}
            <Box style={{ position: 'relative', marginTop: '10px' }} mb="md">
                <Avatar
                    src={avatar}
                    size={130}
                    radius="100%"
                    mx="auto"
                    style={{ 
                        border: '4px solid var(--brand-primary)',
                        boxShadow: '0 8px 16px rgba(156, 54, 181, 0.15)'
                    }}
                    alt={name}
                    color="brand"
                >
                    {name.substring(0, 2).toUpperCase()}
                </Avatar>
                {isVerified && (
                    <Badge 
                        size="xs" 
                        color="green" 
                        variant="filled"
                        leftSection={<IconCertificate size={12} />}
                        style={{
                            position: 'absolute',
                            bottom: -5,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}
                    >
                        {t('guide.verified', 'Onaylı Rehber')}
                    </Badge>
                )}
            </Box>

            {/* Guide Name */}
            <Text fz="xl" fw={700} mt="md">
                {name}
            </Text>
            {guide?.companyName && (
                <Text size="xs" c="dimmed" fw={500}>
                    {guide.companyName}
                </Text>
            )}

            <Divider my="md" />

            <Stack gap="sm" align="flex-start" w="100%">
                {/* Rating & Reviews */}
                <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color="yellow">
                        <IconStar size={14} fill="#fcc419" color="#fcc419" />
                    </ThemeIcon>
                    <Text size="sm" fw={600}>
                        {t('guide.ratingLabel', 'Ortalama Puan:')} {displayRating}
                    </Text>
                </Group>

                {/* Languages */}
                {languages && languages.length > 0 && (
                    <Stack gap={4} align="flex-start" w="100%">
                        <Group gap="xs">
                            <ThemeIcon size="sm" variant="light" color="blue">
                                <IconWorld size={14} />
                            </ThemeIcon>
                            <Text size="sm" fw={600}>
                                {t('guide.languagesLabel', 'Konuştuğu Diller:')}
                            </Text>
                        </Group>
                        <Group gap={4} mt={4} wrap="wrap">
                            {languages.map((lang: any, index: number) => {
                                const code = typeof lang === 'object' ? lang.code : lang;
                                const label = typeof lang === 'object' ? lang.name : lang;
                                return (
                                    <Badge 
                                        key={index} 
                                        size="xs" 
                                        variant="light" 
                                        color="gray"
                                        leftSection={<span style={{ fontSize: '12px' }}>{getLanguageFlag(code)}</span>}
                                    >
                                        {label}
                                    </Badge>
                                );
                            })}
                        </Group>
                    </Stack>
                )}

                {/* Contact Info (if logged in or publicly available) */}
                {guide?.email && (
                    <Group gap="xs" style={{ width: '100%' }} wrap="nowrap">
                        <ThemeIcon size="sm" variant="light" color="purple">
                            <IconMail size={14} />
                        </ThemeIcon>
                        <Text size="sm" truncate style={{ maxWidth: 200 }} title={guide.email}>
                            {guide.email}
                        </Text>
                    </Group>
                )}

                {guide?.phoneNumber && (
                    <Group gap="xs">
                        <ThemeIcon size="sm" variant="light" color="purple">
                            <IconPhone size={14} />
                        </ThemeIcon>
                        <Text size="sm">
                            {guide.phoneNumber}
                        </Text>
                    </Group>
                )}
            </Stack>
        </Card>
    );
}
