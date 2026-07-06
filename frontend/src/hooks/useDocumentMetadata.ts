import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface MetadataOptions {
  titleKey: string;
  titleParams?: Record<string, string | number>;
  descKey: string;
  descParams?: Record<string, string | number>;
}

export function useDocumentMetadata({
  titleKey,
  titleParams = {},
  descKey,
  descParams = {},
}: MetadataOptions) {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    // 1. Sekme başlığını güncelle
    const translatedTitle = t(titleKey, titleParams);
    document.title = translatedTitle;

    // 2. Meta Açıklama (description) etiketini güncelle
    const translatedDesc = t(descKey, descParams);
    
    // Standart description meta etiketi
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', translatedDesc);

    // Open Graph Title
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', translatedTitle);

    // Open Graph Description
    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (!ogDescription) {
      ogDescription = document.createElement('meta');
      ogDescription.setAttribute('property', 'og:description');
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute('content', translatedDesc);

  }, [titleKey, JSON.stringify(titleParams), descKey, JSON.stringify(descParams), i18n.language, t]);
}
