import { Container, Title, Text, Button, Stack, rem } from '@mantine/core';
import { IconMapPinOff } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function NotFound() {
    useDocumentMetadata({
        titleKey: 'seo.notfound_title',
        descKey: 'seo.notfound_desc',
    });

    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <Container size="md" style={{ paddingTop: rem(80), paddingBottom: rem(80) }}>
            <Stack align="center" gap="xl" ta="center">
                <IconMapPinOff 
                    size={120} 
                    stroke={1.5} 
                    color="var(--mantine-color-brand-6)"
                    style={{ opacity: 0.8 }}
                />
                
                <div>
                    <Title 
                        order={1} 
                        style={{ 
                            fontSize: rem(64), 
                            fontWeight: 900, 
                            lineHeight: 1, 
                            marginBottom: rem(20) 
                        }}
                    >
                        404
                    </Title>
                    <Title 
                        order={2} 
                        style={{ 
                            fontSize: rem(32), 
                            fontWeight: 800, 
                            marginBottom: rem(16) 
                        }}
                    >
                        {t('notfound.title', 'Yolunuzu mu Kaybettiniz?')}
                    </Title>
                    <Text 
                        c="dimmed" 
                        size="lg" 
                        maw={540} 
                        mx="auto" 
                        style={{ lineHeight: 1.6 }}
                    >
                        {t('notfound.description', 'Aradığınız sayfa bulunamadı veya taşınmış olabilir. Lütfen adres satırını kontrol edin ya da aşağıdaki butona basarak ana sayfaya dönün.')}
                    </Text>
                </div>

                <Button 
                    size="md" 
                    color="brand" 
                    radius="md" 
                    onClick={() => navigate('/')}
                    style={{ paddingLeft: rem(30), paddingRight: rem(30) }}
                >
                    {t('notfound.backHome', 'Ana Sayfaya Dön')}
                </Button>
            </Stack>
        </Container>
    );
}
