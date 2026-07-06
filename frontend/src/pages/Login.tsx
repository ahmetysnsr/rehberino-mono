import { Title, TextInput, PasswordInput, Button, Paper, Text, Anchor, Tabs, rem, Stack, Group } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { IconMail, IconPhone, IconCheck, IconX } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import { jwtDecode } from 'jwt-decode';
import api from '../services/api';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../contexts/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import { useForm } from '@mantine/form';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function Login() {
    useDocumentMetadata({
        titleKey: 'seo.login_title',
        descKey: 'seo.login_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login, userId, role } = useAuth();

    useEffect(() => {
        if (userId) {
            if (role === 'guide') {
                navigate('/guide-dashboard');
            } else {
                navigate('/');
            }
        }
    }, [userId, role, navigate]);

    const [loginMethod, setLoginMethod] = useState<string | null>('email');
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            email: '',
            phone: '',
            password: '',
        },
        validate: {
            email: (value) => (loginMethod === 'email' && !/^\S+@\S+$/.test(value) ? t('auth.invalidEmail') : null),
            phone: (value) => (loginMethod === 'phone' && value.length < 10 ? t('auth.invalidPhone') : null),
            password: (value) => (value.length < 1 ? t('auth.passwordRequired') : null),
        },
    });

    const handleLogin = async (values: typeof form.values) => {
        setLoading(true);

        try {
            const emailOrPhone = loginMethod === 'email' ? values.email : values.phone;

            const response = await api.post('/auth/login', {
                emailOrPhone,
                password: values.password
            });

            if (response.data?.token) {
                login(response.data.token);
            }
            
            notifications.show({
                title: t('auth.welcomeAlert', 'Hoşgeldiniz!'),
                message: t('auth.loginSuccess', 'Başarıyla giriş yapıldı. Yönlendiriliyorsunuz...'),
                color: 'green',
                icon: <IconCheck size={16} />
            });
            
            const decodedToken = response.data?.token ? jwtDecode<any>(response.data.token) : null;
            const roleVal = decodedToken ? (decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decodedToken['role']) : null;
            const isGuide = roleVal === 'Organizer' || roleVal === 'TourGuide' || roleVal === 'TourCompany';

            setTimeout(() => navigate(isGuide ? '/guide-dashboard' : '/'), 1500);

        } catch (error: any) {
            let errorMessage = t('auth.networkError', 'Sunucuya bağlanırken bir hata oluştu.');

            if (error.message === 'Network Error') {
                errorMessage = t('auth.serverDown', 'Backend sunucusuna ulaşılamıyor (Sunucu kapalı veya CORS ayarları eksik olabilir).');
            } else if (error.response?.data?.errors) {
                const errors = error.response.data.errors;
                errorMessage = Object.values(errors).flat().join(' | ');
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.response?.data?.title) {
                errorMessage = error.response.data.title;
            } else if (error.response?.status === 401) {
                errorMessage = t('auth.invalidCredentials', 'Hatalı e-posta, telefon veya şifre girdiniz.');
            }

            notifications.show({
                title: t('auth.loginFailed', 'Giriş Başarısız'),
                message: errorMessage,
                color: 'red',
                icon: <IconX size={16} />
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout minHeight={550}>
            <Paper shadow="xl" p={40} radius="lg" style={{ width: '100%', maxWidth: 450, backgroundColor: 'var(--mantine-color-body)' }}>
                <Title ta="left" order={2} mb="xl" style={{ fontSize: rem(28), fontWeight: 800 }}>{t('auth.welcome')}</Title>

                <Tabs value={loginMethod} onChange={setLoginMethod} variant="pills" radius="md" color="brand" mb="xl">
                    <Tabs.List grow>
                        <Tabs.Tab id="login-tab-email" value="email" leftSection={<IconMail size={rem(16)} />}>{t('auth.email')}</Tabs.Tab>
                        <Tabs.Tab id="login-tab-phone" value="phone" leftSection={<IconPhone size={rem(16)} />}>{t('auth.phone')}</Tabs.Tab>
                    </Tabs.List>
                </Tabs>

                <form onSubmit={form.onSubmit(handleLogin)}>
                    <Stack gap="md">
                        <AnimatePresence mode="wait">
                            {loginMethod === 'email' ? (
                                <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                                    <TextInput
                                        id="login-email"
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
                                        id="login-phone"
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
                            id="login-password"
                            label={t('auth.password')}
                            placeholder="********"
                            required
                            {...form.getInputProps('password')}
                        />
                        <Group justify="flex-end" mt={-5}>
                            <Anchor 
                                size="xs" 
                                component="button" 
                                type="button" 
                                onClick={() => navigate('/forgot-password')} 
                                c="dimmed"
                            >
                                {t('auth.forgotPasswordLink', 'Şifremi Unuttum')}
                            </Anchor>
                        </Group>
                    </Stack>

                    <Button id="login-submit" type="submit" fullWidth mt="xl" size="md" variant="gradient" radius="md" loading={loading}>
                        {t('auth.login')}
                    </Button>
                </form>

                <Text c="dimmed" size="sm" ta="center" mt="xl">
                    {t('auth.noAccount')}{' '}
                    <Anchor size="sm" component="button" type="button" onClick={() => navigate('/register')} fw={600}>
                        {t('auth.register')}
                    </Anchor>
                </Text>
            </Paper>
        </AuthLayout>
    );
}
