import {
    Paper,
    Center,
    Stack,
    Text,
    PinInput,
    Button,
    Box,
    rem,
    Loader
} from "@mantine/core";
import { useEffect, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import { notifications } from "@mantine/notifications";
import { useDocumentMetadata } from "../hooks/useDocumentMetadata";

export function VerifyAccountPage() {
    useDocumentMetadata({
        titleKey: 'seo.verify_title',
        descKey: 'seo.verify_desc',
    });

    const { t } = useTranslation();
    const navigate = useNavigate();
    const { email, login, logout, userId, isVerified, loading: authLoading } = useAuth();
    const [code, setCode] = useState("");
    const [seconds, setSeconds] = useState(30);
    const [loading, setLoading] = useState(false);
    const [shake, setShake] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isJustVerified, setIsJustVerified] = useState(false);

    const canResend = seconds === 0;
    const isSubmittingRef = useRef(false);

    useEffect(() => {
        if (!authLoading) {
            if (!userId) {
                navigate('/login', { replace: true });
            } else if (isVerified && !isJustVerified) {
                navigate('/', { replace: true });
            }
        }
    }, [userId, isVerified, authLoading, navigate, isJustVerified]);

    const triggerShake = useCallback(() => {
        setShake(true);
        setTimeout(() => setShake(false), 400);
    }, []);

    if (authLoading) {
        return (
            <Center h="100vh">
                <Loader color="brand" size="lg" />
            </Center>
        );
    }

    if (!userId || (isVerified && !isJustVerified)) {
        return null;
    }

    // submit
    const handleSubmit = useCallback(async (value: string) => {
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;

        if (!email) {
            notifications.show({
                title: t('common.error', 'Hata'),
                message: t('auth.verifyEmailRequired', 'Doğrulanacak e-posta adresi bulunamadı. Lütfen tekrar giriş yapın.'),
                color: 'red'
            });
            isSubmittingRef.current = false;
            return;
        }

        setLoading(true);
        setHasError(false);

        try {
            const response = await api.post('/auth/email-verify', {
                email: email,
                code: value
            });
            
            const newToken = response.data?.token;
            if (newToken) {
                setIsJustVerified(true);
                login(newToken);
            }
            
            notifications.show({
                title: t('common.success', 'Başarılı'),
                message: t('auth.verificationSuccess', 'Hesabınız başarıyla doğrulandı! Yönlendiriliyorsunuz...'),
                color: 'teal'
            });

            setTimeout(() => {
                navigate('/', { replace: true });
            }, 2000);
        } catch (error: any) {
            isSubmittingRef.current = false;
            setHasError(true);
            triggerShake();
            setCode("");
            notifications.show({
                title: t('auth.verificationFailed', 'Doğrulama Başarısız'),
                message: error.response?.data?.message || t('auth.invalidVerificationCode', 'Geçersiz veya süresi dolmuş doğrulama kodu.'),
                color: 'red'
            });
        } finally {
            setLoading(false);
        }
    }, [email, login, navigate, t, triggerShake]);

    // countdown
    useEffect(() => {
        if (seconds === 0) return;

        const interval = setInterval(() => {
            setSeconds((s) => s - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [seconds]);

    // AUTO SUBMIT
    useEffect(() => {
        if (code.length === 6 && !loading) {
            handleSubmit(code);
        }
    }, [code, handleSubmit, loading]);

    const handleCodeChange = (value: string) => {
        setCode(value);
        if (hasError) setHasError(false);
    };

    // resend
    const handleResend = async () => {
        if (!canResend || !email) return;

        try {
            await api.post('/auth/email-verify-request', { email });
            setSeconds(30);
            setHasError(false);
            setCode("");
            notifications.show({
                title: t('common.success', 'Başarılı'),
                message: t('auth.verificationCodeResent', 'Yeni doğrulama kodu e-postanıza gönderildi.'),
                color: 'teal'
            });
        } catch (error: any) {
            notifications.show({
                title: t('common.error', 'Hata'),
                message: t('auth.verificationCodeResendFailed', 'Yeni kod gönderilemedi. Lütfen daha sonra tekrar deneyin.'),
                color: 'red'
            });
        }
    };

    return (
        <Box
            className="verify-page-container"
            style={{
                position: 'relative',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                padding: rem(24)
            }}
        >


            {/* Premium Temalar İçin Özel CSS Kuralları */}
            <style>{`
                @keyframes error-shake {
                    0%, 100% { transform: translateX(0); }
                    20%, 60% { transform: translateX(-5px); }
                    40%, 80% { transform: translateX(5px); }
                }

                .verify-page-container {
                    background-color: #f4f6f8 !important;
                    color: #000000 !important;
                    transition: background-color 0.15s ease-out, color 0.15s ease-out !important;
                }
                [data-mantine-color-scheme='dark'] .verify-page-container {
                    background-color: #121315 !important;
                    color: #ffffff !important;
                }

                .verify-card {
                    background-color: #ffffff !important;
                    border-color: rgba(0,0,0,0.05) !important;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04) !important;
                    transition: background-color 0.15s ease-out, border-color 0.15s ease-out, box-shadow 0.15s ease-out !important;
                }
                [data-mantine-color-scheme='dark'] .verify-card {
                    background-color: #1c1d21 !important;
                    border-color: rgba(255,255,255,0.06) !important;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
                }
            `}</style>

            {/* Doğrulama Kartı Ortası */}
            <Center style={{ flex: 1, zIndex: 11, padding: `${rem(24)} 0` }}>
                <Paper
                    className="verify-card"
                    p="xl"
                    radius="xl"
                    maw={380}
                    w="100%"
                    mih={420}
                    withBorder
                    style={{
                        animation: shake ? "error-shake 0.4s ease-in-out" : "none",
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                    }}
                >
                    <Stack align="center" gap="md">

                        <Text fw={700} size="xl" ta="center">
                            {t('auth.verifyCodeTitle', 'Doğrulama Kodu')}
                        </Text>

                        <Text size="sm" c="dimmed" ta="center" px="sm">
                            {t('auth.enterSixDigitCode', '6 haneli kodu gir')}
                        </Text>

                        <PinInput
                            length={6}
                            value={code}
                            onChange={handleCodeChange}
                            type="number"
                            disabled={loading}
                            error={hasError}
                            size="md"
                            gap="xs"
                            style={{ margin: `${rem(16)} 0` }}
                        />

                        <Button
                            fullWidth
                            size="md"
                            onClick={() => handleSubmit(code)}
                            loading={loading}
                            disabled={code.length !== 6}
                            color="brand"
                            radius="md"
                        >
                            {t('auth.send', 'Gönder')}
                        </Button>

                        <Button
                            variant="subtle"
                            fullWidth
                            onClick={handleResend}
                            disabled={!canResend}
                            radius="md"
                        >
                            {canResend
                                ? t('auth.resendCode', 'Kodu yeniden gönder')
                                : t('auth.resendTimer', { seconds, defaultValue: `Tekrar gönder (${seconds}s)` })
                            }
                        </Button>

                    </Stack>
                </Paper>
            </Center>
        </Box>
    );
}