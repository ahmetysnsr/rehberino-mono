import axios from 'axios';
import api from './api';

export interface PresignedUrlResponse {
    uploadUrl: string;
    finalUrl: string;
}

/**
 * Dosyayı önce backend'den alınan Presigned URL ile doğrudan S3'e yükler.
 * @param file Yüklenecek dosya
 * @returns Kalıcı resim URL'i
 */
export const uploadImageToS3 = async (file: File): Promise<string> => {
    try {
        // 1. Backend'den yükleme izni (Presigned URL) al
        // Not: Backend endpoint'in tam adını /images/presigned-url olarak varsayıyorum
        const { data } = await api.get<PresignedUrlResponse>('/images/presigned-url', {
            params: { 
                fileName: `${Date.now()}-${file.name}`,
                contentType: file.type 
            }
        });

        const { uploadUrl, finalUrl } = data;

        // 2. Dosyayı doğrudan S3'e yükle (Backend'i meşgul etmiyoruz)
        // Saf axios kullanıyoruz ki backend token'ımız S3'e gitmesin.
        await axios.put(uploadUrl, file, {
            headers: { 
                'Content-Type': file.type 
            }
        });

        return finalUrl;
    } catch (error: any) {
        console.error("Resim yükleme başarısız:", error);
        throw new Error(error.response?.data?.message || "Resim yüklenirken bir hata oluştu.");
    }
};
