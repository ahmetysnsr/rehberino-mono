import { Title, TextInput, PasswordInput, Button, Paper, Text, Stack, MultiSelect, Textarea, rem, Stepper, Group, Card, UnstyledButton, Badge } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../services/api';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconLanguage, IconUser, IconBriefcase, IconMail, IconArrowRight, IconArrowLeft } from '@tabler/icons-react';
import { AuthLayout } from '../components/AuthLayout';
import { useForm } from '@mantine/form';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

import { useAuth } from '../contexts/AuthContext';
import { ImageUpload } from '../components/ImageUpload';

export function OrganizerRegister() {
    useDocumentMetadata({
        titleKey: 'seo.organizer_register_title',
        descKey: 'seo.organizer_register_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [active, setActive] = useState(0);
    const [languages, setLanguages] = useState<{ value: string; label: string }[]>([]);

    useEffect(() => {
        const fetchLanguages = async () => {
            try {
                // Backend'den gerçek dilleri ve ID'lerini çekiyoruz
                const response = await api.get('/languages'); 
                if(response.data && Array.isArray(response.data)) {
                    setLanguages(response.data.map((l: any) => ({ value: l.id, label: l.nativeName })));
                }
            } catch (error) {
                console.error("Diller yüklenemedi, sistemde dil bulunmuyor olabilir.");
            }
        };
        fetchLanguages();
    }, []);

    const form = useForm({
        initialValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
            bio: '',
            organizerType: 'TourGuide', // 'TourCompany' or 'TourGuide'
            languageIds: [] as string[],
            profilePictureUrl: '',
        },
        validate: (values) => {
            if (active === 1) {
                return {
                    name: values.name.length < 2 ? t('auth.invalidName') : null,
                    email: !/^\S+@\S+$/.test(values.email) ? t('auth.invalidEmail') : null,
                    password: values.password.length < 6 ? t('auth.passwordTooShort') : null,
                    confirmPassword: values.confirmPassword !== values.password ? t('auth.passwordsNotMatch') : null,
                };
            }
            if (active === 2) {
                return {
                    bio: values.bio.length < 20 ? t('organizer.bioMinLengthError', 'Lütfen en az 20 karakterlik bir biyografi yazın.') : null,
                    languageIds: values.languageIds.length === 0 ? t('organizer.languageRequiredError', 'En az bir dil seçmelisiniz.') : null,
                };
            }
            return {};
        },
    });

    const nextStep = () => setActive((current) => {
        const validation = form.validate();
        if (!validation.hasErrors) {
            return current < 3 ? current + 1 : current;
        }
        return current;
    });
    
    const prevStep = () => setActive((current) => (current > 0 ? current - 1 : current));

    const handleRegister = async () => {
        setLoading(true);
        try {
            const response = await api.post('/organizers', {
                name: form.values.name,
                email: form.values.email,
                phone: form.values.phone,
                password: form.values.password,
                bio: form.values.bio,
                organizerType: form.values.organizerType,
                languageIds: form.values.languageIds,
                profilePictureUrl: form.values.profilePictureUrl || null
            });

            const token = response.data?.token;
            if (token) {
                login(token);
            }

            notifications.show({
                title: t('common.success', 'Başarılı!'),
                message: t('organizer.registerSuccess', 'Kaydınız başarıyla oluşturuldu. Yönlendiriliyorsunuz...'),
                color: 'green',
                icon: <IconCheck size={16} />
            });

            setTimeout(() => {
                if (token) {
                    if (form.values.email) {
                        navigate('/verify-page', { replace: true });
                    } else {
                        navigate('/', { replace: true });
                    }
                } else {
                    navigate('/login', { replace: true });
                }
            }, 1500);
        } catch (error: any) {
            notifications.show({
                title: t('common.error', 'Hata'),
                message: error.response?.data?.message || t('organizer.registerError', 'Sunucu hatası. Bilgilerinizi kontrol edin.'),
                color: 'red',
                icon: <IconX size={16} />
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout minHeight={800}>
            <Paper shadow="xl" p={40} radius="xl" style={{ width: '100%', maxWidth: 650, backgroundColor: 'var(--mantine-color-body)' }}>
                <Title ta="center" order={2} mb="xs" fw={900} className="text-gradient" style={{ fontSize: rem(32) }}>{t('organizer.proTitle', 'Rehberino Pro')}</Title>
                <Text ta="center" size="sm" c="dimmed" mb={40}>{t('organizer.registerDesc', 'Rehber kaydınızı tamamlayın.')}</Text>

                <Stepper active={active} onStepClick={setActive} color="brand" allowNextStepsSelect={false} size="sm">
                    <Stepper.Step label={t('organizer.stepAccountType', 'Hesap Türü')} description={t('organizer.stepAccountTypeDesc', 'Kimsiniz?')} icon={<IconUser size={18} />}>
                        <Stack mt="xl">
                            <Group grow>
                                <UnstyledButton 
                                    onClick={() => form.setFieldValue('organizerType', 'TourGuide')}
                                    style={{
                                        border: `2px solid ${form.values.organizerType === 'TourGuide' ? 'var(--mantine-color-brand-6)' : 'var(--mantine-color-default-border)'}`,
                                        padding: '20px',
                                        borderRadius: '12px',
                                        backgroundColor: form.values.organizerType === 'TourGuide' ? 'rgba(156, 54, 181, 0.05)' : 'transparent',
                                    }}
                                >
                                    <IconUser size={32} color="var(--mantine-color-brand-6)" />
                                    <Text fw={700} mt="sm">{t('organizer.individualGuide', 'Bireysel Rehber')}</Text>
                                    <Text size="xs" c="dimmed">{t('organizer.individualGuideDesc', 'Kendi turlarını düzenleyen profesyoneller için.')}</Text>
                                </UnstyledButton>

                                <UnstyledButton 
                                    onClick={() => form.setFieldValue('organizerType', 'TourCompany')}
                                    style={{
                                        border: `2px solid ${form.values.organizerType === 'TourCompany' ? 'var(--mantine-color-brand-6)' : 'var(--mantine-color-default-border)'}`,
                                        padding: '20px',
                                        borderRadius: '12px',
                                        backgroundColor: form.values.organizerType === 'TourCompany' ? 'rgba(156, 54, 181, 0.05)' : 'transparent',
                                    }}
                                >
                                    <IconBriefcase size={32} color="var(--mantine-color-brand-6)" />
                                    <Text fw={700} mt="sm">{t('organizer.tourCompany', 'Tur Şirketi')}</Text>
                                    <Text size="xs" c="dimmed">{t('organizer.tourCompanyDesc', 'Acenteler ve tur operatörleri için.')}</Text>
                                </UnstyledButton>
                            </Group>
                        </Stack>
                    </Stepper.Step>

                    <Stepper.Step label={t('organizer.stepInfo', 'Bilgiler')} description={t('organizer.stepInfoDesc', 'Temel detaylar')} icon={<IconMail size={18} />}>
                        <Stack mt="xl" gap="md">
                            <TextInput label={t('organizer.nameLabel', 'Ad Soyad / Ünvan')} placeholder={t('auth.namePlaceholder', 'Örn: Ahmet Yılmaz')} required {...form.getInputProps('name')} />
                            <TextInput label={t('auth.email', 'E-posta')} placeholder="merhaba@rehberino.com" required {...form.getInputProps('email')} />
                            <TextInput label={t('auth.phone', 'Telefon')} placeholder="05XX XXX XX XX" {...form.getInputProps('phone')} />
                            <Group grow>
                                <PasswordInput label={t('auth.password', 'Şifre')} placeholder="********" required {...form.getInputProps('password')} />
                                <PasswordInput label={t('auth.passwordRepeat', 'Şifre Tekrar')} placeholder="********" required {...form.getInputProps('confirmPassword')} />
                            </Group>
                        </Stack>
                    </Stepper.Step>

                    <Stepper.Step label={t('organizer.stepProfile', 'Profil')} description={t('organizer.stepProfileDesc', 'Uzmanlık')} icon={<IconLanguage size={18} />}>
                        <Stack mt="xl" gap="md">
                            <ImageUpload 
                                label={t('organizer.profilePicture', 'Profil Fotoğrafı (Opsiyonel)')}
                                description={t('organizer.profilePictureDesc', 'Profiliniz için bir profil resmi yükleyin.')}
                                initialUrls={form.values.profilePictureUrl ? [form.values.profilePictureUrl] : []}
                                onUploadSuccess={(urls) => form.setFieldValue('profilePictureUrl', urls[0] || '')}
                            />
                            <MultiSelect
                                label={t('organizer.spokenLanguages', 'Konuştuğunuz Diller')}
                                placeholder={t('organizer.selectLanguages', 'Dilleri seçin')}
                                data={languages}
                                searchable
                                required
                                {...form.getInputProps('languageIds')}
                            />
                            <Textarea
                                label={t('organizer.bioLabel', 'Biyografi / Deneyim')}
                                placeholder={t('organizer.bioPlaceholder', 'Kendinizden bahsedin...')}
                                minRows={5}
                                required
                                {...form.getInputProps('bio')}
                            />
                        </Stack>
                    </Stepper.Step>

                    <Stepper.Completed>
                        <Stack mt="xl" ta="center">
                            <Card withBorder radius="md" p="xl">
                                <IconCheck size={48} color="var(--mantine-color-green-6)" style={{ margin: '0 auto' }} />
                                <Text fw={700} size="lg" mt="md">{t('organizer.ready', 'Hazırız!')}</Text>
                                <Text size="sm" c="dimmed">{t('organizer.clickToComplete', 'Başvurunuzu tamamlamak için aşağıdaki butona tıklayın.')}</Text>
                                <Group justify="center" mt="xl">
                                    <Badge variant="light" color="brand">{form.values.organizerType === 'TourGuide' ? t('organizer.individualGuide', 'Bireysel Rehber') : t('organizer.company', 'Şirket')}</Badge>
                                    <Badge variant="light" color="blue">{t('organizer.languagesCount', { count: form.values.languageIds.length, defaultValue: `${form.values.languageIds.length} Dil` })}</Badge>
                                </Group>
                            </Card>
                        </Stack>
                    </Stepper.Completed>
                </Stepper>

                <Group justify="space-between" mt="xl">
                    {active !== 0 && (
                        <Button variant="default" onClick={prevStep} leftSection={<IconArrowLeft size={16} />}>{t('common.back', 'Geri')}</Button>
                    )}
                    
                    {active < 3 ? (
                        <Button onClick={nextStep} color="brand" rightSection={<IconArrowRight size={16} />} style={{ flex: active === 0 ? 1 : 'unset' }}>{t('common.continue', 'Devam Et')}</Button>
                    ) : (
                        <Button onClick={handleRegister} color="green.6" loading={loading} style={{ flex: 1 }}>{t('organizer.completeApplication', 'Başvuruyu Tamamla')}</Button>
                    )}
                </Group>
            </Paper>
        </AuthLayout>
    );
}
