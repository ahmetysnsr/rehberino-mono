import { Title, TextInput, PasswordInput, Button, Paper, Text, Anchor, Stack, Tabs, rem, SegmentedControl } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconMail, IconPhone } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthLayout } from '../components/AuthLayout';
import { useForm } from '@mantine/form';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function Register() {
    useDocumentMetadata({
        titleKey: 'seo.register_title',
        descKey: 'seo.register_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const { userId, login } = useAuth();

    useEffect(() => {
        if (userId) {
            navigate('/');
        }
    }, [userId, navigate]);

    const [registerMethod, setRegisterMethod] = useState<string | null>('email');
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
        },
        validate: {
            name: (value) => (value.length < 2 ? t('auth.invalidName') : null),
            email: (value) => (registerMethod === 'email' && !/^\S+@\S+$/.test(value) ? t('auth.invalidEmail') : null),
            phone: (value) => (registerMethod === 'phone' && value.length < 10 ? t('auth.invalidPhone') : null),
            password: (value) => (value.length < 6 ? t('auth.passwordTooShort') : null),
            confirmPassword: (value, values) => (value !== values.password ? t('auth.passwordsNotMatch') : null),
        },
    });

    const handleRegister = async (values: typeof form.values) => {
        setLoading(true);
        try {
            const response = await api.post('/customers', {
                name: values.name,
                email: registerMethod === 'email' ? values.email : null,
                phone: registerMethod === 'phone' ? values.phone : null,
                password: values.password
            });

            const token = response.data?.token;
            if (token) {
                login(token);
            }

            notifications.show({
                title: t('tour.success', 'Başarılı!'),
                message: t('auth.registerSuccess', 'Hesabınız başarıyla oluşturuldu. Yönlendiriliyorsunuz...'),
                color: 'green',
                icon: <IconCheck size={16} />
            });

            setTimeout(() => {
                if (token) {
                    if (registerMethod === 'email') {
                        navigate('/verify-page', { replace: true });
                    } else {
                        navigate('/', { replace: true });
                    }
                } else {
                    navigate('/login', { replace: true });
                }
            }, 1500);
            
        } catch (error: any) {
            let errorMessage = t('auth.networkError', 'Sunucuya bağlanırken bir hata oluştu.');
            
            if (error.message === 'Network Error') {
                errorMessage = t('auth.serverDown', 'Backend sunucusuna ulaşılamıyor.');
            } else if (error.response?.data?.errors) {
                const errors = error.response.data.errors;
                errorMessage = Object.values(errors).flat().join(' | ');
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }
            
            notifications.show({
                title: t('auth.registerFailed', 'Kayıt Başarısız'),
                message: errorMessage,
                color: 'red',
                icon: <IconX size={16} />
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout minHeight={600}>
            <Paper shadow="xl" p={40} radius="lg" style={{ width: '100%', maxWidth: 450, backgroundColor: 'var(--mantine-color-body)' }}>
                <Title ta="left" order={2} mb="xs" style={{ fontSize: rem(28), fontWeight: 800 }}>{t('auth.register')}</Title>
                <Text size="sm" c="dimmed" mb="xl">{t('auth.registerDesc', 'Seyahate başlamak için ücretsiz hesabınızı oluşturun.')}</Text>
                
                <Paper withBorder p="md" radius="md" mb="xl" style={{ backgroundColor: 'rgba(156, 54, 181, 0.05)', borderColor: 'rgba(156, 54, 181, 0.1)' }}>
                    <Text size="sm" fw={500} c="brand.7">{t('auth.areYouProfessional', 'Profesyonel misiniz?')}</Text>
                    <Text size="xs" c="dimmed" mb="xs">{t('auth.professionalDesc', 'Tur rehberi veya şirket olarak kayıt olmak için başvurunuzu yapın.')}</Text>
                    <Button variant="light" color="brand" size="xs" fullWidth onClick={() => navigate('/organizer-register')}>
                        {t('auth.registerAsGuide', 'Rehber Olarak Kayıt Ol')}
                    </Button>
                </Paper>

                    <Tabs value={registerMethod} onChange={setRegisterMethod} variant="pills" radius="md" color="brand" mb="xl">
                        <Tabs.List grow>
                            <Tabs.Tab id="register-tab-email" value="email" leftSection={<IconMail size={rem(16)} />}>{t('auth.email')}</Tabs.Tab>
                            <Tabs.Tab id="register-tab-phone" value="phone" leftSection={<IconPhone size={rem(16)} />}>{t('auth.phone')}</Tabs.Tab>
                        </Tabs.List>
                    </Tabs>

                    <form onSubmit={form.onSubmit(handleRegister)}>
                        <Stack gap="md">
                            <TextInput 
                                id="register-name"
                                label={t('auth.name')} 
                                placeholder={t('auth.namePlaceholder', "Örn: Ahmet Yılmaz")} 
                                required 
                                {...form.getInputProps('name')}
                            />
                            
                            <AnimatePresence mode="wait">
                                {registerMethod === 'email' ? (
                                    <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                                        <TextInput 
                                            id="register-email"
                                            label={t('auth.email')} 
                                            type="email"
                                            placeholder="you@rehberino.com" 
                                            required 
                                            {...form.getInputProps('email')}
                                        />
                                    </motion.div>
                                ) : (
                                    <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                                        <TextInput 
                                            id="register-phone"
                                            label={t('auth.phone')} 
                                            type="tel"
                                            placeholder="+90 555 123 4567" 
                                            required 
                                            {...form.getInputProps('phone')}
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
 
                            <PasswordInput 
                                id="register-password"
                                label={t('auth.password')} 
                                placeholder="********" 
                                required 
                                {...form.getInputProps('password')}
                            />
                            <PasswordInput 
                                id="register-confirm-password"
                                label={t('auth.passwordRepeat', "Şifre (Tekrar)")} 
                                placeholder="********" 
                                required 
                                {...form.getInputProps('confirmPassword')}
                            />
                        </Stack>
                        
                        <Button id="register-submit" type="submit" fullWidth mt="xl" size="md" variant="gradient" loading={loading} radius="md">
                            {t('auth.register')}
                        </Button>
                    </form>
                    
                    <Text c="dimmed" size="sm" ta="center" mt="xl">
                        {t('auth.haveAccount')}{' '}
                        <Anchor size="sm" component="button" type="button" onClick={() => navigate('/login')} fw={600}>
                            {t('auth.login')}
                        </Anchor>
                    </Text>
                </Paper>
        </AuthLayout>
    );
}
