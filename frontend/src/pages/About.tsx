import { Container, Title, Text, Paper, SimpleGrid, Card, ThemeIcon, Group, Stack, Box, Grid } from "@mantine/core";
import { useTranslation } from 'react-i18next';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { IconTarget, IconEye, IconShieldCheck, IconCompass, IconHeart, IconAward } from '@tabler/icons-react';

export function About() {
    useDocumentMetadata({
        titleKey: 'seo.about_title',
        descKey: 'seo.about_desc',
    });

    const { t } = useTranslation();



    const values = [
        {
            icon: <IconShieldCheck size={28} />,
            title: t('about.values.trust.title', 'Güvenilirlik & Şeffaflık'),
            description: t('about.values.trust.desc', 'Tüm rehberlerimiz ve tur şirketlerimiz titizlikle doğrulanır. Gizli ücretler veya sürprizler olmadan güvenli seyahat edersiniz.'),
            color: 'teal'
        },
        {
            icon: <IconCompass size={28} />,
            title: t('about.values.expertise.title', 'Yerel Uzmanlık'),
            description: t('about.values.expertise.desc', 'Rotalarımız sıradan turistik geziler değildir. Ruhu olan, yerel kültürü en derinden yaşatan eşsiz deneyimlerdir.'),
            color: 'blue'
        },
        {
            icon: <IconHeart size={28} />,
            title: t('about.values.customer.title', 'Gezgin Odaklılık'),
            description: t('about.values.customer.desc', '7/24 destek hattımız, esnek iptal politikalarımız ve kolay rezervasyon sistemimizle konforunuzu en üstte tutuyoruz.'),
            color: 'red'
        },
        {
            icon: <IconAward size={28} />,
            title: t('about.values.quality.title', 'Nitelikli Deneyimler'),
            description: t('about.values.quality.desc', 'Nicelik yerine niteliğe önem veriyoruz. Kontenjan limitli butik turlar ile rehberinizle birebir iletişim kurabilirsiniz.'),
            color: 'grape'
        }
    ];

    return (
        <Stack gap={50} py="xl">
            {/* Hero Section */}
            <Box 
                style={{ 
                    position: 'relative', 
                    borderRadius: '16px', 
                    overflow: 'hidden', 
                    padding: '80px 20px',
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, rgba(156, 54, 181, 0.1) 0%, rgba(255, 107, 107, 0.1) 100%)',
                    border: '1px solid var(--mantine-color-default-border)'
                }}
            >
                <Container size="sm">
                    <Title 
                        order={1} 
                        style={{ 
                            fontSize: '2.5rem', 
                            fontWeight: 900, 
                            lineHeight: 1.2,
                            background: 'linear-gradient(45deg, #FF6B6B, #9C36B5)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            marginBottom: '16px'
                        }}
                    >
                        {t('about.hero.title', 'Seyahat Deneyimini Yeniden Tanımlıyoruz')}
                    </Title>
                    <Text size="lg" c="dimmed" style={{ maxWidth: 600, margin: '0 auto', lineHeight: 1.6 }}>
                        {t('about.hero.subtitle', 'Rehberino, maceraperest gezginleri yerel uzmanlarla ve sıra dışı rotalarla buluşturan Türkiye\'nin en yenilikçi tur pazar yeridir.')}
                    </Text>
                </Container>
            </Box>

            {/* Mission & Vision */}
            <Container size="xl">
                <Grid gap="xl" align="stretch">
                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Paper withBorder p="xl" radius="md" h="100%" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <Group gap="xs" mb="md">
                                    <ThemeIcon size="lg" radius="md" color="brand" variant="light">
                                        <IconTarget size={22} />
                                    </ThemeIcon>
                                    <Title order={2} size="h3">{t('about.mission.title', 'Misyonumuz')}</Title>
                                </Group>
                                <Text c="dimmed" lh={1.7}>
                                    {t('about.mission.desc', 'Seyahati sıradan bir tatil olmaktan çıkarıp derin anılar biriktirilen keşif süreçlerine dönüştürmek. Yerel rehberleri ekonomik olarak güçlendirirken, gezginlere güvenli, özgün ve erişilebilir maceralar sunmak.')}
                                </Text>
                            </div>
                        </Paper>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Paper withBorder p="xl" radius="md" h="100%" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <Group gap="xs" mb="md">
                                    <ThemeIcon size="lg" radius="md" color="blue" variant="light">
                                        <IconEye size={22} />
                                    </ThemeIcon>
                                    <Title order={2} size="h3">{t('about.vision.title', 'Vizyonumuz')}</Title>
                                </Group>
                                <Text c="dimmed" lh={1.7}>
                                    {t('about.vision.desc', 'Teknoloji ile insan dokunuşunu harmanlayarak Türkiye\'nin ve dünyanın her köşesindeki gizli cennetleri yerel uzmanların gözünden dünyaya açan, küresel ölçekte en çok güvenilen deneyim platformu olmak.')}
                                </Text>
                            </div>
                        </Paper>
                    </Grid.Col>
                </Grid>
            </Container>



            {/* Values */}
            <Container size="xl" mb="xl">
                <Stack align="center" mb={40}>
                    <Title order={2} ta="center">
                        {t('about.values.title', 'Bizi Farklı Kılan Değerlerimiz')}
                    </Title>
                    <Text c="dimmed" ta="center" style={{ maxWidth: 500 }}>
                        {t('about.values.subtitle', 'Platformumuzu kurarken ve büyütürken seyahat tutkumuzu bu temel ilkeler üzerine inşa ettik.')}
                    </Text>
                </Stack>

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
                    {values.map((item, i) => (
                        <Card key={i} withBorder radius="md" p="lg" shadow="xs" style={{ display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'flex-start' }}>
                            <ThemeIcon size={48} radius="md" color={item.color} variant="light" style={{ flexShrink: 0 }}>
                                {item.icon}
                            </ThemeIcon>
                            <div>
                                <Text fw={700} size="md" mb={4}>{item.title}</Text>
                                <Text size="sm" c="dimmed" lh={1.6}>{item.description}</Text>
                            </div>
                        </Card>
                    ))}
                </SimpleGrid>
            </Container>
        </Stack>
    );
}
