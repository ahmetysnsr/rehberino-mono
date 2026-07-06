import { Group, Text, rem, Stack, Image, ActionIcon, SimpleGrid, Card, Loader, Box, Badge, Transition } from '@mantine/core';
import { IconUpload, IconPhoto, IconX, IconCheck } from '@tabler/icons-react';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import type { FileWithPath } from '@mantine/dropzone';
import { useState } from 'react';
import { uploadImageToS3 } from '../services/imageService';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

interface ImageUploadProps {
    onUploadSuccess: (urls: string[]) => void;
    label?: string;
    description?: string;
    initialUrls?: string[];
    maxImages?: number;
}

export function ImageUpload({ onUploadSuccess, label, description, initialUrls = [], maxImages = 5 }: ImageUploadProps) {
    const { t } = useTranslation();
    const [uploading, setUploading] = useState(false);
    const [urls, setUrls] = useState<string[]>(initialUrls);

    const handleUpload = async (files: FileWithPath[]) => {
        if (urls.length + files.length > maxImages) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: t('upload.maxImagesError', { count: maxImages, defaultValue: `En fazla ${maxImages} resim yükleyebilirsiniz.` }),
                color: 'red'
            });
            return;
        }

        setUploading(true);
        const newUrls = [...urls];

        try {
            // Tüm dosyaları paralel olarak yükle
            const uploadPromises = files.map(file => uploadImageToS3(file));
            const results = await Promise.all(uploadPromises);
            
            const updatedUrls = [...newUrls, ...results];
            setUrls(updatedUrls);
            onUploadSuccess(updatedUrls);

            notifications.show({
                title: t('tour.success', 'Başarılı'),
                message: t('upload.successUploaded', { count: files.length, defaultValue: `${files.length} resim başarıyla yüklendi.` }),
                color: 'teal',
                icon: <IconCheck size={16} />
            });
        } catch (error: any) {
            notifications.show({
                title: t('tour.error', 'Hata'),
                message: error.message || t('upload.errorOccurred', 'Bazı resimler yüklenirken hata oluştu.'),
                color: 'red'
            });
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index: number) => {
        const updatedUrls = urls.filter((_, i) => i !== index);
        setUrls(updatedUrls);
        onUploadSuccess(updatedUrls);
    };

    return (
        <Stack gap="xs">
            {label && <Text size="sm" fw={500}>{label}</Text>}
            {description && <Text size="xs" c="dimmed">{description}</Text>}

            <Dropzone
                onDrop={handleUpload}
                onReject={() => notifications.show({ title: t('tour.error', 'Hata'), message: t('upload.invalidFile', 'Geçersiz dosya formatı veya boyutu.'), color: 'red' })}
                maxSize={5 * 1024 ** 2}
                accept={IMAGE_MIME_TYPE}
                loading={uploading}
                radius="md"
                disabled={urls.length >= maxImages}
            >
                <Group justify="center" gap="xl" mih={100} style={{ pointerEvents: 'none' }}>
                    <Dropzone.Accept>
                        <IconUpload style={{ width: rem(42), height: rem(42), color: 'var(--mantine-color-blue-6)' }} stroke={1.5} />
                    </Dropzone.Accept>
                    <Dropzone.Reject>
                        <IconX style={{ width: rem(42), height: rem(42), color: 'var(--mantine-color-red-6)' }} stroke={1.5} />
                    </Dropzone.Reject>
                    <Dropzone.Idle>
                        <IconPhoto style={{ width: rem(42), height: rem(42), color: 'var(--mantine-color-dimmed)' }} stroke={1.5} />
                    </Dropzone.Idle>

                    <div>
                        <Text size="md" inline ta="center" fw={500}>
                            {urls.length >= maxImages ? t('upload.maxReached', 'Maksimum resim sayısına ulaşıldı') : t('upload.dragOrClick', 'Resimleri sürükleyin veya tıklayın')}
                        </Text>
                        <Text size="xs" c="dimmed" inline mt={7} ta="center">
                            {t('upload.imagesUploadedCount', { count: urls.length, max: maxImages, defaultValue: `${urls.length} / ${maxImages} resim yüklendi` })}
                        </Text>
                    </div>
                </Group>
            </Dropzone>

            {urls.length > 0 && (
                <SimpleGrid cols={{ base: 2, sm: 3, md: 5 }} spacing="sm" mt="xs">
                    {urls.map((url, index) => (
                        <Box key={url} style={{ position: 'relative' }}>
                            <Card padding={0} radius="md" withBorder shadow="xs">
                                <Image
                                    src={url}
                                    h={100}
                                    fallbackSrc="https://placehold.co/200x200?text=Hata"
                                    style={{ objectFit: 'cover' }}
                                />
                            </Card>
                            <ActionIcon
                                variant="filled"
                                color="red"
                                size="xs"
                                radius="xl"
                                style={{ position: 'absolute', top: -5, right: -5, zIndex: 10 }}
                                onClick={() => removeImage(index)}
                            >
                                <IconX size={10} />
                            </ActionIcon>
                            {index === 0 && (
                                <Badge 
                                    size="xs" 
                                    variant="filled" 
                                    color="brand" 
                                    style={{ position: 'absolute', bottom: 5, left: 5, zIndex: 5 }}
                                >
                                    {t('upload.cover', 'Kapak')}
                                </Badge>
                            )}
                        </Box>
                    ))}
                </SimpleGrid>
            )}
        </Stack>
    );
}
