import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CITIES, CONDITION_TAGS, SCHOOLS_CLINICS } from '../data/mockData';
import { ConditionTag, DiscoverSubTab, SchoolClinic, VideoStage } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { SchoolMapCanvas } from '../components/SchoolMapCanvas';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';
import { StatusChip } from '../components/StatusChip';
import { AppBottomSheet } from '../components/AppBottomSheet';

export function DiscoverScreen() {
  const {
    language,
    textScale,
    discoverSubTab,
    setDiscoverSubTab,
    videos,
    guides,
    events,
    savedSchoolIds,
    toggleSaveSchool,
    toggleSaveVideo,
    toggleSaveGuide,
    toggleRsvpEvent,
    saveSchoolSearch,
    savedSearches,
    removeSavedSearch,
    setModal,
  } = useApp();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [savedOnly, setSavedOnly] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // Filters managed cleanly via bottom sheet
  const [cityFilter, setCityFilter] = useState<(typeof CITIES)[number]>('All');
  const [selectedTags, setSelectedTags] = useState<ConditionTag[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>('s1');
  const [stageFilter, setStageFilter] = useState<'all' | VideoStage>('all');

  const activeFilterCount =
    (cityFilter !== 'All' ? 1 : 0) + selectedTags.length + (verifiedOnly ? 1 : 0);

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOOLS_CLINICS.filter((s) => {
      if (savedOnly && !savedSchoolIds.includes(s.id)) return false;
      if (cityFilter !== 'All' && s.city !== cityFilter) return false;
      if (verifiedOnly && !s.verified) return false;
      if (q && !`${s.area} ${s.city} ${s.name} ${s.type}`.toLowerCase().includes(q)) return false;
      if (selectedTags.length > 0 && !selectedTags.some((tag) => s.conditions.includes(tag))) return false;
      return true;
    });
  }, [query, savedOnly, savedSchoolIds, cityFilter, verifiedOnly, selectedTags]);

  const visibleVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (savedOnly && !v.saved) return false;
      if (stageFilter !== 'all' && v.stage !== stageFilter) return false;
      if (q && !`${v.titleEn} ${v.titleBn} ${v.speaker}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [videos, savedOnly, stageFilter, query]);

  const visibleGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => {
      if (savedOnly && !g.saved) return false;
      if (stageFilter !== 'all' && g.stage !== stageFilter) return false;
      if (q && !`${g.titleEn} ${g.titleBn} ${g.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [guides, savedOnly, stageFilter, query]);

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (savedOnly && !ev.rsvped) return false;
      if (cityFilter !== 'All' && ev.city !== cityFilter) return false;
      if (q && !`${ev.titleEn} ${ev.location} ${ev.city}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [events, savedOnly, cityFilter, query]);

  const toggleTag = (tag: ConditionTag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const resetFilters = () => {
    setCityFilter('All');
    setSelectedTags([]);
    setVerifiedOnly(false);
    setStageFilter('all');
  };

  const renderSchoolCard = ({ item }: { item: SchoolClinic }) => {
    const saved = savedSchoolIds.includes(item.id);
    const active = selectedPinId === item.id;
    return (
      <Pressable
        onPress={() => {
          setSelectedPinId(item.id);
          setModal({ type: 'schoolDetail', schoolId: item.id });
        }}
        style={[styles.schoolCard, shadow.card, active && styles.schoolCardActive]}
      >
        <View style={styles.schoolCardTop}>
          <StatusChip
            label={item.verified ? 'Verified' : 'Community'}
            tone={item.verified ? 'verified' : 'community'}
            icon={item.verified ? 'shield-checkmark' : undefined}
          />
          <Pressable onPress={() => toggleSaveSchool(item.id)} hitSlop={8}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={saved ? colors.primary : colors.textTertiary}
            />
          </Pressable>
        </View>
        <Text style={[styles.cardTitle, { fontSize: 15.5 * textScale }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.cardMeta}>
          {item.type} · {item.area}, {item.city} · {item.rating.toFixed(1)}★ ({item.reviewCount})
        </Text>
        <View style={styles.tagWrap}>
          {item.conditions.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.softTag}>
              <Text style={styles.softTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </Pressable>
    );
  };

  const tabs: Array<{ key: DiscoverSubTab; label: string }> = [
    { key: 'schools', label: language === 'bn' ? 'স্কুল ও ক্লিনিক' : 'Schools' },
    { key: 'videos', label: language === 'bn' ? 'ভিডিও' : 'Videos' },
    { key: 'resources', label: language === 'bn' ? 'রিসোর্স' : 'Resources' },
    { key: 'events', label: language === 'bn' ? 'ইভেন্ট' : 'Events' },
  ];

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 14, 22) }]}>
      {/* Clean Header */}
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { fontSize: 24 * textScale }]}>
            {language === 'bn' ? 'ডিসকভার' : 'Discover'}
          </Text>
          <Pressable
            onPress={() => setSavedOnly((v) => !v)}
            style={[styles.savedChip, savedOnly && styles.savedChipActive]}
          >
            <Ionicons
              name={savedOnly ? 'bookmark' : 'bookmark-outline'}
              size={14}
              color={savedOnly ? colors.textOnPrimary : colors.primaryDark}
            />
            <Text style={[styles.savedChipText, savedOnly && { color: colors.textOnPrimary }]}>
              {language === 'bn' ? 'সংরক্ষিত' : 'Saved'}
            </Text>
          </Pressable>
        </View>

        {/* Search + Filter Button */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={17} color={colors.textTertiary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={
                language === 'bn'
                  ? 'স্কুল, এলাকা বা ভিডিও খুঁজুন...'
                  : 'Search schools, areas, videos...'
              }
              placeholderTextColor={colors.textTertiary}
              style={styles.searchInput}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={colors.textTertiary} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            onPress={() => setFilterOpen(true)}
            style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
            accessibilityLabel="Open filters"
          >
            <Ionicons
              name="options-outline"
              size={18}
              color={activeFilterCount > 0 ? colors.textOnPrimary : colors.primaryDark}
            />
            {activeFilterCount > 0 ? (
              <Text style={styles.filterBadge}>{activeFilterCount}</Text>
            ) : null}
          </Pressable>
        </View>

        <UnderlineTabs
          activeKey={discoverSubTab}
          onChange={setDiscoverSubTab}
          gap={20}
          scrollable
          tabs={tabs}
        />
      </View>

      {/* Main Content */}
      <FadeSlideView transitionKey={discoverSubTab} style={{ flex: 1 }} distance={8} duration={200}>
        {discoverSubTab === 'schools' ? (
          <View style={{ flex: 1 }}>
            {/* Map / List toggle bar */}
            <View style={styles.toolbarRow}>
              <Text style={styles.countText}>
                {filteredSchools.length} {language === 'bn' ? 'টি প্রতিষ্ঠান' : 'places'}
              </Text>
              <View style={styles.segmentWrap}>
                <Pressable
                  onPress={() => setViewMode('map')}
                  style={[styles.segBtn, viewMode === 'map' && styles.segBtnActive]}
                >
                  <Ionicons
                    name="map-outline"
                    size={14}
                    color={viewMode === 'map' ? colors.primary : colors.textSecondary}
                  />
                  <Text style={[styles.segText, viewMode === 'map' && styles.segTextActive]}>Map</Text>
                </Pressable>
                <Pressable
                  onPress={() => setViewMode('list')}
                  style={[styles.segBtn, viewMode === 'list' && styles.segBtnActive]}
                >
                  <Ionicons
                    name="list-outline"
                    size={14}
                    color={viewMode === 'list' ? colors.primary : colors.textSecondary}
                  />
                  <Text style={[styles.segText, viewMode === 'list' && styles.segTextActive]}>List</Text>
                </Pressable>
              </View>
            </View>

            <FlashList
              data={filteredSchools}
              keyExtractor={(item) => item.id}
              renderItem={renderSchoolCard}
              contentContainerStyle={styles.listContent}
              ListHeaderComponent={
                <View style={{ gap: 12, marginBottom: 12 }}>
                  {viewMode === 'map' ? (
                    <SchoolMapCanvas
                      items={filteredSchools}
                      selectedId={selectedPinId}
                      onSelect={setSelectedPinId}
                    />
                  ) : null}

                  {savedSearches.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.savedStrip}>
                      {savedSearches.map((ss) => (
                        <View key={ss.id} style={styles.savedFilterPill}>
                          <Pressable
                            onPress={() => {
                              setQuery(ss.area);
                              setSelectedTags(ss.tags);
                            }}
                          >
                            <Text style={styles.savedFilterText}>{ss.label}</Text>
                          </Pressable>
                          <Pressable onPress={() => removeSavedSearch(ss.id)} hitSlop={8}>
                            <Ionicons name="close" size={13} color={colors.textSecondary} />
                          </Pressable>
                        </View>
                      ))}
                    </ScrollView>
                  ) : null}
                </View>
              }
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <Ionicons name="search-outline" size={28} color={colors.textTertiary} />
                  <Text style={styles.emptyText}>No matching schools or clinics.</Text>
                </View>
              }
            />
          </View>
        ) : null}

        {discoverSubTab === 'videos' ? (
          <FlashList
            data={visibleVideos}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageRow}>
                {[
                  { key: 'all' as const, label: 'All ages' },
                  { key: 'pregnancy' as const, label: 'Pregnancy' },
                  { key: '0-4' as const, label: '0–4 yrs' },
                  { key: '4-10' as const, label: '4–10 yrs' },
                  { key: 'teen' as const, label: 'Teens' },
                ].map((s) => {
                  const active = stageFilter === s.key;
                  return (
                    <Pressable
                      key={s.key}
                      onPress={() => setStageFilter(s.key)}
                      style={[styles.stageChip, active && styles.stageChipActive]}
                    >
                      <Text style={[styles.stageText, active && { color: colors.textOnPrimary }]}>{s.label}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            }
            renderItem={({ item: v }) => (
              <Pressable
                onPress={() => setModal({ type: 'videoPlayer', videoId: v.id })}
                style={[styles.videoCard, shadow.card]}
              >
                <View style={[styles.videoThumb, { backgroundColor: v.softColor }]}>
                  <Ionicons name="play" size={20} color={v.accentColor} style={{ marginLeft: 2 }} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.videoMetaTop}>
                    <StatusChip
                      label={v.isPremium ? 'Premium' : 'Free'}
                      tone={v.isPremium ? 'info' : 'verified'}
                    />
                    <Text style={styles.cardMeta}>{v.duration}</Text>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {language === 'bn' ? v.titleBn : v.titleEn}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {v.speaker} · {v.views} views
                  </Text>
                </View>
                <Pressable onPress={() => toggleSaveVideo(v.id)} hitSlop={8}>
                  <Ionicons
                    name={v.saved ? 'bookmark' : 'bookmark-outline'}
                    size={18}
                    color={v.saved ? colors.primary : colors.textTertiary}
                  />
                </Pressable>
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No videos match your filter.</Text>
              </View>
            }
          />
        ) : null}

        {discoverSubTab === 'resources' ? (
          <FlashList
            data={visibleGuides}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item: g }) => (
              <Pressable
                onPress={() => setModal({ type: 'resourceDetail', resourceId: g.id })}
                style={[styles.schoolCard, shadow.card]}
              >
                <View style={styles.schoolCardTop}>
                  <StatusChip label={g.category} tone="info" />
                  <Pressable onPress={() => toggleSaveGuide(g.id)} hitSlop={8}>
                    <Ionicons
                      name={g.saved ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={g.saved ? colors.primary : colors.textTertiary}
                    />
                  </Pressable>
                </View>
                <Text style={styles.cardTitle}>
                  {language === 'bn' ? g.titleBn : g.titleEn}
                </Text>
                <Text style={styles.cardMeta} numberOfLines={2}>
                  {language === 'bn' ? g.summaryBn : g.summaryEn}
                </Text>
                <Text style={styles.guideRead}>{g.readTime} →</Text>
              </Pressable>
            )}
          />
        ) : null}

        {discoverSubTab === 'events' ? (
          <FlashList
            data={visibleEvents}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item: ev }) => (
              <View style={[styles.schoolCard, shadow.card]}>
                <View style={styles.schoolCardTop}>
                  <StatusChip label={ev.category} tone="primary" />
                  <Text style={styles.eventDate}>{ev.dateLabel}</Text>
                </View>
                <Text style={styles.cardTitle}>
                  {language === 'bn' ? ev.titleBn : ev.titleEn}
                </Text>
                <Text style={styles.cardMeta}>
                  {ev.timeLabel} · {ev.location} ({ev.spots})
                </Text>
                <Text style={styles.eventDesc}>
                  {language === 'bn' ? ev.descriptionBn : ev.descriptionEn}
                </Text>
                <Button
                  mode={ev.rsvped ? 'outlined' : 'contained'}
                  onPress={() => toggleRsvpEvent(ev.id)}
                  style={styles.rsvpBtn}
                >
                  {ev.rsvped ? 'RSVP Confirmed' : 'Reserve spot'}
                </Button>
              </View>
            )}
          />
        ) : null}
      </FadeSlideView>

      {/* Filter Bottom Sheet */}
      <AppBottomSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title={language === 'bn' ? 'ফিল্টার ও অবস্থান' : 'Filters & Location'}
        subtitle="Refine schools, events, and resources"
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
          <Text style={styles.sheetLabel}>City / Location</Text>
          <View style={styles.sheetChips}>
            {CITIES.map((c) => {
              const active = cityFilter === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCityFilter(c)}
                  style={[styles.stageChip, active && styles.stageChipActive]}
                >
                  <Text style={[styles.stageText, active && { color: colors.textOnPrimary }]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sheetLabel}>Condition tags</Text>
          <View style={styles.sheetChips}>
            {CONDITION_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.stageChip, active && styles.stageChipActive]}
                >
                  <Text style={[styles.stageText, active && { color: colors.textOnPrimary }]}>{tag}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => setVerifiedOnly((v) => !v)}
            style={styles.verifyRow}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.verifyTitle}>Verified institutions only</Text>
              <Text style={styles.cardMeta}>Hide unconfirmed community submissions</Text>
            </View>
            <Ionicons
              name={verifiedOnly ? 'checkbox' : 'square-outline'}
              size={22}
              color={verifiedOnly ? colors.primary : colors.textTertiary}
            />
          </Pressable>

          <View style={styles.sheetBtnRow}>
            <Button mode="outlined" onPress={resetFilters} style={{ flex: 1 }} textColor={colors.text}>
              Reset
            </Button>
            <Button
              mode="outlined"
              onPress={() => {
                saveSchoolSearch(query || (cityFilter === 'All' ? '' : cityFilter), selectedTags);
              }}
              style={{ flex: 1 }}
            >
              Save
            </Button>
            <Button mode="contained" onPress={() => setFilterOpen(false)} style={{ flex: 1 }}>
              Apply
            </Button>
          </View>
        </ScrollView>
      </AppBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  top: {
    paddingHorizontal: 18,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
  },
  savedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  savedChipActive: {
    backgroundColor: colors.primary,
  },
  savedChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 13,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryMuted,
  },
  filterBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
  },
  countText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  segBtnActive: {
    backgroundColor: colors.surface,
  },
  segText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segTextActive: {
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
  },
  savedStrip: {
    gap: 8,
  },
  savedFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  savedFilterText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  schoolCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 7,
    marginBottom: 10,
  },
  schoolCardActive: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  schoolCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontWeight: '700',
    color: colors.text,
  },
  cardMeta: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  softTag: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  softTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  stageRow: {
    gap: 8,
    marginBottom: 12,
  },
  stageChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stageChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stageText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text,
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    gap: 12,
    marginBottom: 10,
  },
  videoThumb: {
    width: 60,
    height: 60,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoMetaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guideRead: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  eventDate: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  eventDesc: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
  rsvpBtn: {
    marginTop: 4,
    borderRadius: radius.sm,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    color: colors.textSecondary,
  },
  sheetBody: {
    gap: 14,
    paddingBottom: 6,
  },
  sheetLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  sheetChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfaceMuted,
    padding: 13,
    borderRadius: radius.sm,
  },
  verifyTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
  },
  sheetBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
});
