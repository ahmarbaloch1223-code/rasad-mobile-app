import { router } from 'expo-router';
import { Check, Grid2X2, List, SlidersHorizontal, X } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartButton, OfflineBanner, ProductCard, ResponsiveGrid } from '@/components/common';
import { AppText, Button, IconButton, Pill, Sheet, Skeleton } from '@/components/ui';
import { useCategories, useProducts } from '@/hooks/useCatalog';
import { useTheme } from '@/theme/ThemeProvider';

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
] as const;

export default function CatalogScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [grid, setGrid] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high'>('recommended');
  const categories = useCategories();
  const products = useProducts(query);
  const selectedFilterCount =
    selectedCategories.length + (maxPrice === null ? 0 : 1) + (sort === 'recommended' ? 0 : 1);
  const visibleProducts = [...(products.data ?? [])]
    .filter(
      (product) =>
        (selectedCategories.length === 0 || selectedCategories.includes(product.category)) &&
        (maxPrice === null || product.price <= maxPrice),
    )
    .sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      return 0;
    });
  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([categories.refetch(), products.refetch()]);
    setRefreshing(false);
  };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={false} />
      <View style={{ padding: theme.spacing.lg, paddingBottom: theme.spacing.sm }}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <AppText variant="title">Catalog</AppText>
          <CartButton />
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
          <View
            style={{
              flex: 1,
              height: 52,
              borderRadius: theme.radius.md,
              borderWidth: 1,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.md,
            }}
          >
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search products or brands"
              placeholderTextColor={theme.colors.textSecondary}
              style={{ color: theme.colors.text }}
            />
          </View>
          <IconButton
            label={selectedFilterCount ? `Filters, ${selectedFilterCount} active` : 'Filters'}
            icon={
              <SlidersHorizontal
                size={20}
                color={selectedFilterCount ? theme.colors.accent : theme.colors.text}
              />
            }
            tone="surface"
            onPress={() => setFiltersVisible(true)}
          />
          <IconButton
            label={grid ? 'List view' : 'Grid view'}
            icon={
              grid ? (
                <List size={20} color={theme.colors.text} />
              ) : (
                <Grid2X2 size={20} color={theme.colors.text} />
              )
            }
            tone="surface"
            onPress={() => setGrid(!grid)}
          />
        </View>
      </View>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{
          padding: theme.spacing.lg,
          paddingTop: 0,
          paddingBottom: 112,
        }}
      >
        {categories.isLoading ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <Skeleton width={96} height={36} />
            <Skeleton width={96} height={36} />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              {categories.data?.map((c) => {
                const selected = selectedCategories.includes(c.id);
                return (
                  <Pill
                    key={c.id}
                    label={c.name}
                    selected={selected}
                    accessibilityRole="checkbox"
                    onPress={() => {
                      setQuery('');
                      setSelectedCategories((current) =>
                        selected ? current.filter((id) => id !== c.id) : [...current, c.id],
                      );
                    }}
                  />
                );
              })}
            </View>
          </ScrollView>
        )}
        <View style={{ marginTop: theme.spacing.lg }}>
          {products.isLoading ? (
            <View style={{ gap: theme.spacing.md }}>
              <Skeleton height={180} />
              <Skeleton height={180} />
            </View>
          ) : products.isError ? (
            <AppText>Could not load catalog</AppText>
          ) : grid ? (
            <ResponsiveGrid>
              {visibleProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onPress={() => router.push(`/product/${p.id}`)}
                />
              ))}
            </ResponsiveGrid>
          ) : (
            <View style={{ gap: theme.spacing.sm }}>
              {visibleProducts.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => router.push(`/product/${p.id}`)}
                  style={{
                    minHeight: 88,
                    borderRadius: theme.radius.lg,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    padding: theme.spacing.md,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      width: 64,
                      height: 64,
                      marginRight: theme.spacing.md,
                      borderRadius: theme.radius.md,
                      backgroundColor: theme.isDark ? theme.colors.surfaceAlt : p.imageTone,
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {p.image ? (
                      <Image
                        source={p.image}
                        resizeMode="contain"
                        style={{ width: 60, height: 60, borderRadius: theme.radius.sm }}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="label">{p.name}</AppText>
                    <AppText variant="caption" tone="secondary">
                      {p.brand}
                    </AppText>
                  </View>
                  <AppText variant="numeric">Rs. {p.price.toLocaleString()}</AppText>
                </Pressable>
              ))}
            </View>
          )}
          {!products.isLoading && !products.isError && visibleProducts.length === 0 ? (
            <AppText tone="secondary" align="center" style={{ marginTop: theme.spacing.xl }}>
              No products match these filters. Try changing or clearing them.
            </AppText>
          ) : null}
        </View>
      </ScrollView>
      <Sheet visible={filtersVisible} onDismiss={() => setFiltersVisible(false)}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <AppText variant="title">Filter products</AppText>
          <IconButton
            label="Close filters"
            tone="transparent"
            icon={<X size={20} color={theme.colors.text} />}
            onPress={() => setFiltersVisible(false)}
          />
        </View>
        <AppText variant="heading" style={{ marginTop: theme.spacing.lg }}>
          Category
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}
        >
          {(categories.data ?? []).map((category) => {
            const selected = selectedCategories.includes(category.id);
            return (
              <Pressable
                key={category.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() =>
                  setSelectedCategories((current) =>
                    selected
                      ? current.filter((id) => id !== category.id)
                      : [...current, category.id],
                  )
                }
                style={{
                  minHeight: 40,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.xs,
                  paddingHorizontal: theme.spacing.md,
                  borderRadius: theme.radius.pill,
                  borderWidth: 1,
                  borderColor: selected ? theme.colors.accent : theme.colors.border,
                  backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surface,
                }}
              >
                {selected ? <Check size={14} color={theme.colors.accent} /> : null}
                <AppText variant="caption">{category.name}</AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="heading" style={{ marginTop: theme.spacing.lg }}>
          Maximum price
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}
        >
          {[
            { value: null, label: 'Any price' },
            { value: 250, label: 'Up to Rs. 250' },
            { value: 1000, label: 'Up to Rs. 1,000' },
            { value: 3000, label: 'Up to Rs. 3,000' },
          ].map((option) => {
            const selected = maxPrice === option.value;
            return (
              <Pressable
                key={option.label}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setMaxPrice(option.value)}
                style={{
                  minHeight: 40,
                  justifyContent: 'center',
                  paddingHorizontal: theme.spacing.md,
                  borderRadius: theme.radius.pill,
                  borderWidth: 1,
                  borderColor: selected ? theme.colors.accent : theme.colors.border,
                  backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surface,
                }}
              >
                <AppText variant="caption">{option.label}</AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="heading" style={{ marginTop: theme.spacing.lg }}>
          Sort by
        </AppText>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
          {sortOptions.map((option) => {
            const selected = sort === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setSort(option.value)}
                style={{
                  flex: 1,
                  minHeight: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: theme.spacing.xs,
                  borderRadius: theme.radius.md,
                  borderWidth: 1,
                  borderColor: selected ? theme.colors.accent : theme.colors.border,
                  backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surface,
                }}
              >
                <AppText variant="caption" align="center">
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => {
              setSelectedCategories([]);
              setMaxPrice(null);
              setSort('recommended');
            }}
          >
            Clear all
          </Button>
          <Button fullWidth style={{ flex: 1 }} onPress={() => setFiltersVisible(false)}>
            Show {visibleProducts.length} products
          </Button>
        </View>
      </Sheet>
    </SafeAreaView>
  );
}
