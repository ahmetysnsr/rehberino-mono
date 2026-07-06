import { useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { CategoryList } from '../components/CategoryList';
import { TourSection } from '../components/TourSection';
import { TourCard } from '../components/TourCard';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { Text, Alert, Skeleton, SimpleGrid, Container, Button, Group, Title as MantineTitle, Box, Badge, CloseButton, Pagination, Avatar, rem, Card } from '@mantine/core';
import { IconAlertCircle, IconX, IconUsers, IconCalendarClock, IconMapPin, IconStar, IconWorld } from '@tabler/icons-react';
import { useDebouncedValue } from '@mantine/hooks';
import { TourFilterMenu } from '../components/TourFilterMenu';
import { useHomeRecommendations, useToursFilter, useAllGuides, type TourFilterParams } from '../hooks/useTours';
import { TourCardOverlay } from '../components/TourCardOverlay';
import {CustomerNotificationBoard} from "../components/CustomerNotificationBoard.tsx";
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { useSearchStore } from '../store/useSearchStore';
import { Link } from 'react-router-dom';

export function Home() {
    useDocumentMetadata({
        titleKey: 'seo.home_title',
        descKey: 'seo.home_desc',
    });

    const { t } = useTranslation();
    const { searchQuery, setSearchQuery, isFilterOpen, setFilterOpen } = useSearchStore();
    const [debouncedSearchQuery] = useDebouncedValue(searchQuery, 500);
    const [activeCategory, setActiveCategory] = useState('all');

    // Filter States
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
    const [minRating, setMinRating] = useState<number | string>(0);
    const [location, setLocation] = useState('');
    const [page, setPage] = useState(1);

    // Fetch Recommendations
    const { data: sections, isLoading: loadingSections, error: sectionsError } = useHomeRecommendations();

    // Check if filtering is active
    const isFiltering = !!(debouncedSearchQuery || activeCategory !== 'all' || location || priceRange[0] > 0 || priceRange[1] < 10000 || (minRating !== 0 && minRating !== '0'));

    const categoryMap: Record<string, number> = {
        'culture': 0, 'history': 1, 'adventure': 2, 'sea': 3, 'food': 4, 'nature': 5
    };

    const filterParams: TourFilterParams = {
        text: debouncedSearchQuery || undefined,
        category: activeCategory !== 'all' ? categoryMap[activeCategory] : undefined,
        location: location || undefined,
        minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
        maxPrice: priceRange[1] < 10000 ? priceRange[1] : undefined,
        minRating: minRating || undefined,
        pageNumber: page,
        pageSize: 12
    };

    // Fetch Search Results
    const { data: searchResults, isLoading: searching, error: searchError } = useToursFilter(filterParams, isFiltering);

    // Fetch Alternative Tours for the second section (overlay style)
    const { data: alternativeToursResult } = useToursFilter({
        pageSize: 4,
        pageNumber: 2
    }, !isFiltering);

    const alternativeTours = alternativeToursResult?.items;

    const clearFilters = () => {
        setSearchQuery('');
        setActiveCategory('all');
        setPriceRange([0, 10000]);
        setMinRating(0);
        setLocation('');
        setPage(1);
    };

    return (
        <>
            <HeroSection
                value={searchQuery}
                onChange={setSearchQuery}
                onSearch={() => { }} // Not strictly needed anymore due to debounce
                onFilterClick={() => setFilterOpen(true)}
            />
            {isFiltering && (
                <CategoryList
                    activeCategory={activeCategory}
                    onSelectCategory={setActiveCategory}
                />
            )}

            {/* Aktif Filtre Rozetleri */}
            {isFiltering && (
                <Container size="xl" mb="lg">
                    <Group gap="xs">
                        <Text size="sm" fw={600} mr="xs">{t('home.activeFilters', 'Aktif Filtreler:')}</Text>

                        {searchQuery && (
                            <Badge variant="light" color="brand" rightSection={<CloseButton size="xs" onClick={() => setSearchQuery('')} />}>
                                "{searchQuery}"
                            </Badge>
                        )}

                        {activeCategory !== 'all' && (
                            <Badge variant="light" color="blue" rightSection={<CloseButton size="xs" onClick={() => setActiveCategory('all')} />}>
                                {t(`categories.${activeCategory}`)}
                            </Badge>
                        )}

                        {location && (
                            <Badge variant="light" color="green" rightSection={<CloseButton size="xs" onClick={() => setLocation('')} />}>
                                {location}
                            </Badge>
                        )}

                        {(priceRange[0] > 0 || priceRange[1] < 10000) && (
                            <Badge variant="light" color="orange" rightSection={<CloseButton size="xs" onClick={() => setPriceRange([0, 10000])} />}>
                                ₺{priceRange[0]} - ₺{priceRange[1]}
                            </Badge>
                        )}

                        {Number(minRating) > 0 && (
                            <Badge variant="light" color="yellow" rightSection={<CloseButton size="xs" onClick={() => setMinRating(0)} />}>
                                {minRating}+ ★
                            </Badge>
                        )}

                        <Button variant="subtle" size="compact-xs" color="red" leftSection={<IconX size={12} />} onClick={clearFilters}>
                            {t('home.clearAll', 'Hepsini Temizle')}
                        </Button>
                    </Group>
                </Container>
            )}

            <TourFilterMenu
                opened={isFilterOpen}
                onClose={() => setFilterOpen(false)}
                location={location}
                setLocation={setLocation}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                minRating={minRating}
                setMinRating={setMinRating}
                onApply={() => setFilterOpen(false)}
                onClear={clearFilters}
            />

            {loadingSections || searching ? (
                <Container size="xl" py="xl">
                    <Skeleton height={30} width="30%" radius="md" mb="xl" />
                    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} height={320} radius="xl" />
                        ))}
                    </SimpleGrid>
                </Container>
            ) : searchError || sectionsError ? (
                <Container size="xl" py="xl">
                    <Alert icon={<IconAlertCircle size={16} />} title={t('tour.error', 'Hata')} color="red" variant="filled" radius="md">
                        {t('home.fetchError', 'Sunucuya bağlanılamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.')}
                    </Alert>
                </Container>
            ) : isFiltering && searchResults ? (
                <Container size="xl" py="xl">
                    <Group justify="space-between" mb="xl">
                        <MantineTitle order={2} size="h3">
                            {t('home.searchResults', 'Arama Sonuçları')} ({searchResults.totalCount})
                        </MantineTitle>
                        <Button variant="subtle" color="gray" leftSection={<IconX size={16} />} onClick={clearFilters}>
                            {t('home.closeSearch', 'Aramayı Kapat')}
                        </Button>
                    </Group>

                    {searchResults.items.length === 0 ? (
                        <Box ta="center" py={50}>
                            <Text size="lg" c="dimmed" mb="md">{t('home.noToursFound', 'Aradığınız kriterlere uygun tur bulunamadı.')}</Text>
                            <Button variant="light" color="brand" onClick={clearFilters}>{t('home.clearFilters', 'Temizle')}</Button>
                        </Box>
                    ) : (
                        <>
                            <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
                                {searchResults.items.map((tour) => (
                                    <Box key={tour.id} h={320}>
                                        <TourCard {...tour} />
                                    </Box>
                                ))}
                            </SimpleGrid>

                            {searchResults.totalPages > 1 && (
                                <Group justify="center" mt={50}>
                                    <Pagination
                                        total={searchResults.totalPages}
                                        value={page}
                                        onChange={setPage}
                                        color="brand"
                                        radius="md"
                                    />
                                </Group>
                            )}
                        </>
                    )}
                </Container>
            ) : (
                <>
                    {/* Keşfedilmeyi Bekleyen Rotalar (Visual Overlay Grid) */}
                    {!isFiltering && alternativeTours && alternativeTours.length > 0 && (
                        <Container size="xl" py="xl">
                            <Box mb="xl">
                                <MantineTitle order={2} size="h1" className="text-gradient" mb="xs">
                                    {t('home.alternativeSectionTitle', 'Keşfedilmeyi Bekleyen Rotalar')}
                                </MantineTitle>
                                <Text c="dimmed" size="md">
                                    {t('home.alternativeSectionDesc', 'Ezber bozan lokasyonlar ve eşsiz maceralar sizi bekliyor.')}
                                </Text>
                            </Box>
                            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
                                {alternativeTours.map((tour) => (
                                    <Box key={tour.id} h={320}>
                                        <TourCardOverlay {...tour} />
                                    </Box>
                                ))}
                            </SimpleGrid>
                        </Container>
                    )}

                    {/* Why Choose Us features */}
                    <WhyChooseUsSection />

                    {/* Kategori Seçim Bölümü */}
                    <CategoryList
                        activeCategory={activeCategory}
                        onSelectCategory={setActiveCategory}
                    />

                    {/* Render first tour section (usually Popüler Turlar) if exists */}
                    {sections && sections.length > 0 && (
                        <TourSection
                            key={0}
                            title={sections[0].title}
                            tours={sections[0].tours}
                            actionLabel={sections[0].actionLabel}
                        />
                    )}

                    {/* Render the remaining tour sections */}
                    {sections && sections.slice(1).map((section, index) => (
                        <TourSection
                            key={index + 1}
                            title={section.title}
                            tours={section.tours}
                            actionLabel={section.actionLabel}
                        />
                    ))}

                    {/* Featured guides section */}
                    <FeaturedGuidesSection />

                    {/* Testimonials Section */}
                    {!isFiltering && <TestimonialsSection />}

                    {/* Call to action footer section */}
                    <BecomeGuideCTA />
                </>
            )}
        </>
    );
}

// -------------------------------------------------------------
// subcomponents for premium landing page styling
// -------------------------------------------------------------

function WhyChooseUsSection() {
    const { t } = useTranslation();
    
    const features = [
        {
            icon: <IconUsers size={32} color="var(--brand-primary)" />,
            title: t('home.features.guidesTitle', 'Doğrulanmış Yerel Rehberler'),
            desc: t('home.features.guidesDesc', 'Sadece bölgeyi en iyi bilen, sertifikalı ve yüksek puanlı profesyonel yerel rehberlerle çalışıyoruz.')
        },
        {
            icon: <IconCalendarClock size={32} color="var(--brand-secondary)" />,
            title: t('home.features.flexibleTitle', 'Esnek Rezervasyon'),
            desc: t('home.features.flexibleDesc', 'Planlarınız mı değişti? Son 24 saate kadar cezasız iptal veya kolay tarih değiştirme imkanı sunuyoruz.')
        },
        {
            icon: <IconMapPin size={32} color="var(--brand-primary)" />,
            title: t('home.features.routesTitle', 'Kişiselleştirilmiş Deneyimler'),
            desc: t('home.features.routesDesc', 'Klişe kalabalıklardan uzaklaşın; rehberinizle konuşarak tamamen size özel seyahat rotaları oluşturun.')
        }
    ];

    return (
        <Container size="xl" py={40} mt={10}>
            <Box ta="center" mb={40}>
                <MantineTitle order={2} size="h1" className="text-gradient" mb="xs">
                    {t('home.whyChooseUsTitle', 'Neden Rehberino?')}
                </MantineTitle>
                <Text c="dimmed" size="md" style={{ maxWidth: 600 }} mx="auto">
                    {t('home.whyChooseUsDesc', 'Seyahatinizi sıradanlıktan uzaklaştıracak en özel deneyimlerle tanışın.')}
                </Text>
            </Box>

            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
                {features.map((item, idx) => (
                    <Box 
                        key={idx}
                        p="lg"
                        style={{
                            borderRadius: '16px',
                            border: '1px solid var(--mantine-color-default-border)',
                            backgroundColor: 'var(--mantine-color-body)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                        }}
                        className="feature-card-hover"
                    >
                        <Box mb="md">{item.icon}</Box>
                        <Text fw={700} size="lg" mb="xs">{item.title}</Text>
                        <Text size="sm" c="dimmed" style={{ lineHeight: 1.6 }}>{item.desc}</Text>
                    </Box>
                ))}
            </SimpleGrid>
        </Container>
    );
}

function getLanguageFlag(code: string): string {
    const cleanCode = code.trim().toLowerCase();
    switch (cleanCode) {
        case 'tr': return '🇹🇷';
        case 'en': return '🇬🇧';
        case 'de': return '🇩🇪';
        case 'fr': return '🇫🇷';
        case 'it': return '🇮🇹';
        case 'es': return '🇪🇸';
        case 'ru': return '🇷🇺';
        default: return '🏳️';
    }
}

function FeaturedGuidesSection() {
    const { t } = useTranslation();
    const { data: dbGuides, isLoading } = useAllGuides();

    if (isLoading) {
        return (
            <Container size="xl" py={40} mt={10}>
                <Box ta="center" mb={40}>
                    <Skeleton height={30} width="30%" radius="md" mx="auto" mb="xl" />
                    <Skeleton height={20} width="50%" radius="md" mx="auto" />
                </Box>
                <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
                    {[1, 2, 3, 4].map((i) => (
                        <Card key={i} withBorder padding="lg" radius="lg" style={{ height: 320, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <Skeleton height={90} circle mb="md" />
                            <Skeleton height={20} width="60%" radius="md" mb="sm" />
                            <Skeleton height={15} width="80%" radius="md" mb="md" />
                            <Skeleton height={15} width="40%" radius="md" mb="xl" />
                            <Skeleton height={36} width="100%" radius="md" />
                        </Card>
                    ))}
                </SimpleGrid>
            </Container>
        );
    }

    if (!dbGuides || dbGuides.length === 0) {
        return null;
    }

    const displayGuides = dbGuides.slice(0, 4);

    const activeGuides = displayGuides.map(guide => {
        const id = guide.id || guide.Id;
        const name = guide.name || guide.Name;
        const avatar = guide.profilePictureUrl || undefined;
        const bio = guide.bio || 'Yerel Deneyim Uzmanı';
        const rating = guide.averageRating !== undefined && guide.averageRating > 0
            ? guide.averageRating.toFixed(1)
            : t('tour.new', 'Yeni');
        const languages = guide.languages ? (typeof guide.languages[0] === 'object' ? guide.languages.map((l: any) => l.code || l) : guide.languages) : [];
        const isVerified = guide.isVerified !== undefined ? guide.isVerified : true;
        const badge = isVerified ? t('tour.verifiedGuide', 'Doğrulanmış') : t('tour.localGuide', 'Rehber');

        return { id, name, avatar, bio, rating, languages, badge };
    });

    return (
        <Container size="xl" py={40} mt={10}>
            <Box ta="center" mb={40}>
                <MantineTitle order={2} size="h1" className="text-gradient" mb="xs">
                    {t('home.featuredGuidesTitle', 'Öne Çıkan Yerel Rehberler')}
                </MantineTitle>
                <Text c="dimmed" size="md" style={{ maxWidth: 600 }} mx="auto">
                    {t('home.featuredGuidesDesc', 'Seyahatinizi unutulmaz kılacak alanında uzman profesyonel rehberlerimiz.')}
                </Text>
            </Box>

            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
                {activeGuides.map((guide, idx) => (
                    <Box 
                        key={idx}
                        p="lg"
                        style={{
                            borderRadius: '16px',
                            border: '1px solid var(--mantine-color-default-border)',
                            backgroundColor: 'var(--mantine-color-body)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
                            textAlign: 'center',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                        }}
                        className="guide-card-hover"
                    >
                        <Box style={{ position: 'relative' }} mb="md">
                            <Avatar 
                                src={guide.avatar} 
                                size={90} 
                                radius="100%" 
                                style={{ border: '3px solid var(--brand-primary)' }}
                                color="brand"
                            >
                                {guide.name.substring(0, 2).toUpperCase()}
                            </Avatar>
                            <Badge 
                                size="xs" 
                                color="orange" 
                                variant="filled"
                                style={{
                                    position: 'absolute',
                                    bottom: -5,
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                }}
                            >
                                {guide.badge}
                            </Badge>
                        </Box>

                        <Text fw={700} size="md" mb={4}>{guide.name}</Text>
                        <Text size="xs" c="dimmed" mb="sm" style={{ minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }} lineClamp={2}>
                            {guide.bio}
                        </Text>

                        <Group gap={4} justify="center" mb="sm">
                            <IconStar size={14} color="#fcc419" fill="#fcc419" />
                            <Text size="xs" fw={600}>{guide.rating}</Text>
                        </Group>

                        {guide.languages && guide.languages.length > 0 && (
                            <Group gap={4} justify="center" mb="lg">
                                <IconWorld size={14} color="gray" />
                                <Group gap={6}>
                                     {guide.languages.map((lang: string, lIdx: number) => (
                                         <span key={lIdx} style={{ fontSize: '18px' }} title={lang}>
                                             {getLanguageFlag(lang)}
                                         </span>
                                     ))}
                                </Group>
                            </Group>
                        )}

                        <Button 
                            variant="light" 
                            color="brand" 
                            size="xs" 
                            radius="md" 
                            fullWidth
                            component={Link}
                            to={`/guide/${guide.id}`}
                        >
                            {t('home.meetGuide', 'Profili İncele')}
                        </Button>
                    </Box>
                ))}
            </SimpleGrid>
        </Container>
    );
}

function TestimonialsSection() {
    const { t } = useTranslation();
    
    const testimonials = [
        {
            name: t('home.testimonials.merve.name', 'Merve Çelik'),
            role: t('home.testimonials.merve.role', 'Gezgin, İstanbul'),
            comment: t('home.testimonials.merve.comment', 'Kapadokya turumuz harika geçti! Rehberimiz Caner Bey bölgeye o kadar hakim ki, turistik yerler yerine kimsenin bilmediği vadileri gezdirdi. Kesinlikle tavsiye ederim.'),
            rating: 5,
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
        },
        {
            name: t('home.testimonials.hakan.name', 'Hakan Yılmaz'),
            role: t('home.testimonials.hakan.role', 'Fotoğrafçı, Ankara'),
            comment: t('home.testimonials.hakan.comment', 'Likya Yolu trekking turuna katıldım. Organizasyon kusursuzdu. Kamp alanları, rota planlaması ve rehberin ilgisi 10/10. Bir sonraki turu sabırsızlıkla bekliyorum.'),
            rating: 5,
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80"
        },
        {
            name: t('home.testimonials.selin.name', 'Selin Aksoy'),
            role: t('home.testimonials.selin.role', 'Yemek Sever, İzmir'),
            comment: t('home.testimonials.selin.comment', 'Ege gastronomi turunda hem harika lezzetler denedik hem de harika yerler keşfettik. Yerel rehberlerin samimiyeti ve bilgisi platformun en büyük artısı.'),
            rating: 5,
            avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80"
        }
    ];

    return (
        <Container size="xl" py={50} mt={10}>
            <Box ta="center" mb={40}>
                <MantineTitle order={2} size="h1" className="text-gradient" mb="xs">
                    {t('home.testimonialsTitle', 'Gezginlerin Deneyimleri')}
                </MantineTitle>
                <Text c="dimmed" size="md" style={{ maxWidth: 600 }} mx="auto">
                    {t('home.testimonialsDesc', 'Rehberino ile seyahat eden mutlu kullanıcılarımızın gerçek deneyimleri.')}
                </Text>
            </Box>

            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
                {testimonials.map((item, idx) => (
                    <Box 
                        key={idx}
                        p="lg"
                        className="testimonial-card"
                    >
                        <Group gap="sm" mb="md">
                            <Avatar src={item.avatar} size="md" radius="xl" />
                            <div>
                                <Text fw={700} size="sm">{item.name}</Text>
                                <Text size="xs" c="dimmed">{item.role}</Text>
                            </div>
                        </Group>
                        <Group gap={2} mb="sm">
                            {Array(item.rating).fill(0).map((_, i) => (
                                <IconStar key={i} size={14} color="#fcc419" fill="#fcc419" />
                            ))}
                        </Group>
                        <Text size="sm" style={{ fontStyle: 'italic', lineHeight: 1.6 }}>
                            "{item.comment}"
                        </Text>
                    </Box>
                ))}
            </SimpleGrid>
        </Container>
    );
}

function BecomeGuideCTA() {
    const { t } = useTranslation();

    return (
        <Container size="xl" py={40} mb={30} mt={10}>
            <Box 
                p={{ base: 'xl', md: 50 }}
                style={{
                    borderRadius: rem(24),
                    background: 'var(--brand-gradient)',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 10px 30px rgba(156, 54, 181, 0.25)'
                }}
            >
                {/* Background decorative blurry circles */}
                <div style={{
                    position: 'absolute',
                    width: '300px',
                    height: '300px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '100%',
                    top: '-100px',
                    right: '-100px',
                    filter: 'blur(30px)'
                }} />
                <div style={{
                    position: 'absolute',
                    width: '150px',
                    height: '150px',
                    background: 'rgba(255,255,255,0.15)',
                    borderRadius: '100%',
                    bottom: '-50px',
                    left: '-50px',
                    filter: 'blur(20px)'
                }} />

                <Group justify="space-between" align="center" style={{ position: 'relative', zIndex: 1 }} wrap="nowrap" className="cta-flex-wrap">
                    <Box style={{ maxWidth: 650 }}>
                        <MantineTitle order={2} size="h1" c="white" mb="md" style={{ fontSize: rem(32), fontWeight: 800 }}>
                            {t('home.cta.title', 'Kendi turlarınızı düzenlemeye başlayın!')}
                        </MantineTitle>
                        <Text c="white" size="md" opacity={0.92} style={{ lineHeight: 1.6, fontWeight: 500 }}>
                            {t('home.cta.desc', 'Rehberino Pro\'ya katılarak uzmanlığınızı kazanca dönüştürün. Kendi turlarınızı oluşturun, esnek çalışma saatleri ile dünyanın dört bir yanından gelen seyahat severlerle buluşun.')}
                        </Text>
                    </Box>
                    <Box style={{ flexShrink: 0 }} className="cta-btn-container">
                        <Button 
                            component={Link}
                            to="/organizer-register"
                            size="lg" 
                            radius="xl" 
                            variant="white" 
                            color="dark"
                            fw={700}
                            style={{
                                color: 'var(--brand-primary)',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                            }}
                            className="cta-button-hover"
                        >
                            {t('home.cta.button', 'Rehber Olarak Kaydol')}
                        </Button>
                    </Box>
                </Group>
            </Box>
        </Container>
    );
}
