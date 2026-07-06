import { Title, TextInput, PasswordInput, Button, Paper, Text, Anchor, rem, Stack, Center, PinInput, Group } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { IconMail, IconLock, IconArrowLeft, IconCheck, IconX } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../services/api';
import { notifications } from '@mantine/notifications';
import { AuthLayout } from '../components/AuthLayout';
import { useForm } from '@mantine/form';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function ForgotPassword() {
    useDocumentMetadata({
        titleKey: 'seo.forgot_password_title',
        descKey: 'seo.forgot_password_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const [step, setStep] = useState<1 | 2>(1);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');

    const requestForm = useForm({
        initialValues: {
            email: '',
        },
        validate: {
            email: (value) => (!/^\S+@\S+$/.test(value) ? t('auth.invalidEmail', 'Geçersiz e-posta adresi.') : null),
        },
    });

    const resetForm = useForm({
        initialValues: {
            password: '',
            passwordConfirm: '',
        },
        validate: {
            password: (value) => (value.length < 6 ? t('auth.passwordTooShort', 'Şifre en az 6 karakter olmalıdır.') : null),
            passwordConfirm: (value, values) => (value !== values.password ? t('auth.passwordsNotMatch', 'Şifreler birbiriyle eşleşmiyor!') : null),
        },
    });

    const handleRequestCode = async (values: typeof requestForm.values) => {
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email: values.email });
            setEmail(values.email);
            setStep(2);
            notifications.show({
                title: t('common.success', 'Başarılı'),
                message: t('auth.resetCodeSent', 'Şifre sıfırlama kodu e-postanıza gönderildi.'),
                color: 'green',
                icon: <IconCheck size={16} />
            });
        } catch (error: any) {
            notifications.show({
                title: t('common.error', 'Hata'),
                message: error.response?.data?.message || t('auth.forgotPasswordFailed', 'Kod gönderilirken bir hata oluştu.'),
                color: 'red',
                icon: <IconX size={16} />
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (values: typeof resetForm.values) => {
        if (code.length !== 6) {
            notifications.show({
                title: t('common.warning', 'Uyarı'),
                message: t('auth.enterSixDigitCode', '6 haneli kodu giriniz.'),
                color: 'orange'
            });
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/reset-password', {
                email,
                code,
                newPassword: values.password
            });

            notifications.show({
                title: t('common.success', 'Başarılı'),
                message: t('auth.resetPasswordSuccess', 'Şifreniz başarıyla güncellendi! Giriş ekranına yönlendiriliyorsunuz...'),
                color: 'green',
                icon: <IconCheck size={16} />
            });

            setTimeout(() => navigate('/login'), 2000);
        } catch (error: any) {
            notifications.show({
                title: t('common.error', 'Hata'),
                message: error.response?.data?.message || t('auth.resetPasswordFailed', 'Şifre sıfırlanamadı. Lütfen kodu kontrol edin.'),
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
                <Group gap="xs" mb="lg">
                    <Anchor component="button" type="button" onClick={() => (step === 2 ? setStep(1) : navigate('/login'))} c="dimmed" style={{ display: 'flex', alignItems: 'center' }}>
                        <IconArrowLeft size={16} style={{ marginRight: rem(4) }} />
                        {t('common.back', 'Geri')}
                    </Anchor>
                </Group>

                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Title order={2} mb="xs" style={{ fontSize: rem(24), fontWeight: 800 }}>
                                {t('auth.forgotPasswordTitle', 'Şifremi Unuttum')}
                            </Title>
                            <Text size="sm" c="dimmed" mb="xl">
                                {t('auth.forgotPasswordDesc', 'Kayıtlı e-posta adresinizi girin, şifrenizi sıfırlamanız için size bir kod gönderelim.')}
                            </Text>

                            <form onSubmit={requestForm.onSubmit(handleRequestCode)}>
                                <Stack gap="md">
                                    <TextInput
                                        id="forgot-email"
                                        label={t('auth.email', 'E-posta')}
                                        type="email"
                                        placeholder="you@rehberino.com"
                                        required
                                        leftSection={<IconMail size={rem(16)} />}
                                        {...requestForm.getInputProps('email')}
                                    />
                                    <Button
                                        type="submit"
                                        fullWidth
                                        size="md"
                                        variant="gradient"
                                        radius="md"
                                        loading={loading}
                                    >
                                        {t('auth.sendCode', 'Doğrulama Kodu Gönder')}
                                    </Button>
                                </Stack>
                            </form>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Title order={2} mb="xs" style={{ fontSize: rem(24), fontWeight: 800 }}>
                                {t('auth.resetPasswordTitle', 'Yeni Şifre Tanımla')}
                            </Title>
                            <Text size="sm" c="dimmed" mb="xl">
                                {t('auth.resetPasswordDesc', 'E-postanıza gönderilen 6 haneli kodu ve yeni şifrenizi girerek şifrenizi güncelleyin.')}
                            </Text>

                            <form onSubmit={resetForm.onSubmit(handleResetPassword)}>
                                <Stack gap="md">
                                    <Text size="sm" fw={500} mb={-5}>
                                        {t('auth.verifyCodeTitle', 'Doğrulama Kodu')}
                                    </Text>
                                    <Center>
                                        <PinInput
                                            length={6}
                                            value={code}
                                            onChange={setCode}
                                            type="number"
                                            size="md"
                                            gap="xs"
                                        />
                                    </Center>

                                    <PasswordInput
                                        label={t('auth.newPasswordLabel', 'Yeni Şifre')}
                                        placeholder="********"
                                        required
                                        leftSection={<IconLock size={rem(16)} />}
                                        {...resetForm.getInputProps('password')}
                                    />

                                    <PasswordInput
                                        label={t('auth.passwordRepeat', 'Şifre (Tekrar)')}
                                        placeholder="********"
                                        required
                                        leftSection={<IconLock size={rem(16)} />}
                                        {...resetForm.getInputProps('passwordConfirm')}
                                    />

                                    <Button
                                        type="submit"
                                        fullWidth
                                        size="md"
                                        variant="gradient"
                                        radius="md"
                                        loading={loading}
                                    >
                                        {t('auth.updatePassword', 'Şifreyi Güncelle')}
                                    </Button>
                                </Stack>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Paper>
        </AuthLayout>
    );
}
