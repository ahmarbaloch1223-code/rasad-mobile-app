import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, MapPin, Search } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import {
  CartButton,
  EmptyState,
  ErrorState,
  OfflineBanner,
  ProductCard,
  ResponsiveGrid,
} from '@/components/common';
import { AppText, Card, IconButton, Skeleton } from '@/components/ui';
import { useActivePromotions, useBanners, useCategories, useProducts } from '@/hooks/useCatalog';
import { promotionDescription } from '@/services/promotionService';
import { shadows } from '@/theme/shadows';
import { useTheme } from '@/theme/ThemeProvider';

type HomeCarouselSlide = {
  id: string;
  title: string;
  subtitle: string;
  image: ImageSourcePropType;
};

const DEFAULT_HOME_SLIDES: HomeCarouselSlide[] = [
  {
    id: 'fresh-produce',
    title: 'Fresh choices for your shop',
    subtitle: 'Browse everyday market essentials',
    image: require('../../../assets/home-banner-produce.jpg'),
  },
  {
    id: 'fresh-market',
    title: 'Stock up on the good stuff',
    subtitle: 'Find trusted favourites for every day',
    image: require('../../../assets/home-banner-fresh-market.jpg'),
  },
  {
    id: 'smart-shopping',
    title: 'Everything on your list',
    subtitle: 'Explore the full Rasad catalogue',
    image: require('../../../assets/home-banner-shopping.jpg'),
  },
];

export default function HomeScreen() {
  const theme = useTheme();
  const { profile } = useAuth();
  const { width: screenWidth } = useWindowDimensions();
  const [offline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const banners = useBanners('HOME');
  const promotions = useActivePromotions();
  const categories = useCategories();
  const products = useProducts();
  const bannerSlides = useMemo<HomeCarouselSlide[]>(
    () =>
      banners.data?.length
        ? banners.data.map((banner) => ({
            id: banner.id,
            title: banner.title,
            subtitle: 'Explore products in the Rasad catalogue',
            image: { uri: banner.imageUrl },
          }))
        : DEFAULT_HOME_SLIDES,
    [banners.data],
  );
  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        banners.refetch(),
        promotions.refetch(),
        categories.refetch(),
        products.refetch(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={offline} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.md,
          paddingBottom: 112,
        }}
      >
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <View>
            <AppText variant="caption" tone="secondary">
              <MapPin size={12} color={theme.colors.textSecondary} /> Lahore · Main shop
            </AppText>
            <AppText variant="title">Hello, {profile?.fullName.trim() || 'there'}</AppText>
          </View>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <CartButton />
            <IconButton
              label="Notifications"
              icon={<Bell size={20} color={theme.colors.text} />}
              onPress={() => router.push('/notifications')}
            />
          </View>
        </View>
        <PressSearch />
        {banners.isLoading ? (
          <Skeleton height={208} style={{ marginTop: theme.spacing.lg }} />
        ) : banners.isError ? (
          <ErrorState
            title="Offers unavailable"
            message="We couldn't load current offers."
            onRetry={() => void banners.refetch()}
          />
        ) : (
          <HomeBannerCarousel
            key={`${bannerSlides.map((slide) => slide.id).join(':')}-${screenWidth}`}
            slides={bannerSlides}
            width={screenWidth - theme.spacing.lg * 2}
          />
        )}
        {promotions.isLoading ? (
          <Skeleton height={92} style={{ marginTop: theme.spacing.md }} />
        ) : promotions.isError ? (
          <ErrorState
            title="Promotions unavailable"
            message="We couldn't load current promotion details."
            onRetry={() => void promotions.refetch()}
          />
        ) : promotions.data?.length ? (
          <View style={{ marginTop: theme.spacing.lg }}>
            <AppText variant="heading">Current promotions</AppText>
            {promotions.data.map((promotion) => (
              <Card
                key={promotion.id}
                ruled
                style={{ marginTop: theme.spacing.sm, gap: theme.spacing.xs }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: theme.spacing.sm,
                  }}
                >
                  <AppText variant="label">{promotionDescription(promotion)}</AppText>
                  <AppText variant="label" tone="accent">
                    {promotion.code}
                  </AppText>
                </View>
                {promotion.minimumOrder > 0 ? (
                  <AppText variant="caption" tone="secondary">
                    Minimum order Rs. {promotion.minimumOrder.toLocaleString()}
                  </AppText>
                ) : null}
                <AppText variant="caption" tone="secondary">
                  Valid until {new Date(promotion.endsAt).toLocaleDateString()}. Promotion codes are
                  informational; checkout discount application is not enabled yet.
                </AppText>
              </Card>
            ))}
          </View>
        ) : null}
        {categories.isLoading ? (
          <View
            style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}
          >
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} width={112} height={88} />
            ))}
          </View>
        ) : categories.isError ? (
          <ErrorState
            title="Categories unavailable"
            message="We couldn't load product categories."
            onRetry={() => void categories.refetch()}
          />
        ) : categories.data?.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: theme.spacing.xl }}
          >
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              {categories.data?.map((category) => (
                <Card
                  key={category.id}
                  ruled
                  style={{
                    width: 112,
                    height: 88,
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  }}
                  onPress={() => router.push('/(tabs)/catalog')}
                >
                  <AppText variant="label">{category.name}</AppText>
                  <AppText variant="caption" tone="secondary">
                    {category.count === undefined ? 'Browse items' : `${category.count} items`}
                  </AppText>
                </Card>
              ))}
            </View>
          </ScrollView>
        ) : (
          <EmptyState
            title="No categories yet"
            description="Check back soon for available products."
          />
        )}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: theme.spacing.xxl,
          }}
        >
          <AppText variant="heading">Popular this week</AppText>
          <AppText variant="label" tone="accent" onPress={() => router.push('/(tabs)/catalog')}>
            View all
          </AppText>
        </View>
        {products.isLoading ? (
          <Skeleton height={220} style={{ marginTop: theme.spacing.md }} />
        ) : products.isError ? (
          <ErrorState
            title="Products unavailable"
            message="We couldn't load products."
            onRetry={() => void products.refetch()}
          />
        ) : products.data?.length ? (
          <View style={{ marginTop: theme.spacing.md }}>
            <ResponsiveGrid>
              {products.data.slice(0, 6).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPress={() => router.push(`/product/${product.id}`)}
                />
              ))}
            </ResponsiveGrid>
          </View>
        ) : (
          <EmptyState
            title="No products available"
            description="There are no active products to show right now."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function HomeBannerCarousel({ slides, width }: { slides: HomeCarouselSlide[]; width: number }) {
  const theme = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % slides.length;
        scrollRef.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, width]);

  const updateIndex = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.max(0, Math.min(next, slides.length - 1)));
  };

  return (
    <View style={{ marginTop: theme.spacing.lg }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={updateIndex}
        style={{ width }}
      >
        {slides.map((slide) => (
          <Card
            key={slide.id}
            onPress={() => router.push('/(tabs)/catalog')}
            style={{
              width,
              height: 208,
              padding: 0,
              overflow: 'hidden',
              ...shadows.card,
            }}
          >
            <Image
              source={slide.image}
              accessibilityLabel={slide.title}
              resizeMode="cover"
              style={{ width: '100%', height: '100%', position: 'absolute' }}
            />
            <LinearGradient
              colors={['rgba(10, 26, 18, 0.02)', 'rgba(10, 26, 18, 0.82)']}
              style={{
                flex: 1,
                justifyContent: 'flex-end',
                padding: theme.spacing.lg,
              }}
            >
              <AppText
                variant="caption"
                style={{ color: '#FFFFFF', opacity: 0.88, letterSpacing: 1 }}
              >
                RASAD · EVERYDAY ESSENTIALS
              </AppText>
              <AppText
                variant="heading"
                style={{
                  color: '#FFFFFF',
                  marginTop: theme.spacing.xs,
                  textShadowColor: '#000000',
                  textShadowRadius: 6,
                }}
              >
                {slide.title}
              </AppText>
              <AppText
                variant="caption"
                style={{ color: '#FFFFFF', opacity: 0.9, marginTop: theme.spacing.xs }}
              >
                {slide.subtitle}
              </AppText>
            </LinearGradient>
          </Card>
        ))}
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: theme.spacing.xs,
          marginTop: theme.spacing.sm,
        }}
      >
        {slides.map((slide, index) => (
          <Pressable
            key={slide.id}
            accessibilityRole="button"
            accessibilityLabel={`Show slide ${index + 1}`}
            onPress={() => {
              setActiveIndex(index);
              scrollRef.current?.scrollTo({ x: index * width, animated: true });
            }}
            hitSlop={8}
            style={{
              width: activeIndex === index ? 20 : 7,
              height: 7,
              borderRadius: theme.radius.pill,
              backgroundColor: activeIndex === index ? theme.colors.accent : theme.colors.border,
            }}
          />
        ))}
      </View>
    </View>
  );
}

function PressSearch() {
  const theme = useTheme();
  return (
    <Card
      ruled
      onPress={() => router.push('/(tabs)/catalog')}
      style={{
        marginTop: theme.spacing.lg,
        height: 52,
        borderRadius: theme.radius.md,
        backgroundColor: theme.colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
      }}
    >
      <Search size={18} color={theme.colors.text} />
      <AppText tone="secondary">Search products and brands</AppText>
    </Card>
  );
}
