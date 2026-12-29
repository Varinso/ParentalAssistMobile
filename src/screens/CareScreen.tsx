import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { CITIES, EDUCATORS, HEALTH_CAMPS, PROFESSIONALS } from '../data/mockData';
import { CareSubTab } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { StatusChip } from '../components/StatusChip';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';

export function CareScreen() {
  const {
    language,
    textScale,
    careSubTab,
    setCareSubTab,
    setModal,
    bookings,
    cancelBooking,
    createBooking,
  } = useApp();
  const insets = useSafeAreaInsets();
  const [city, setCity] = useState<(typeof CITIES)[number]>('All');
  const [bookingScope, setBookingScope] = useState<'upcoming' | 'history'>('upcoming');

  const tabs: Array<{ key: CareSubTab; label: string }> = [
    { key: 'professionals', label: language === 'bn' ? 'ডাক্তার' : 'Doctors' },
    { key: 'educators', label: language === 'bn' ? 'শিক্ষক' : 'Educators' },
    { key: 'camps', label: language === 'bn' ? 'ক্যাম্প' : 'Camps' },
    { key: 'bookings', label: language === 'bn' ? 'বুকিং' : 'Bookings' },
  ];

  const pros = useMemo(
    () => (city === 'All' ? PROFESSIONALS : PROFESSIONALS.filter((p) => p.city === city)),
    [city]
  );
  const edus = useMemo(
    () => (city === 'All' ? EDUCATORS : EDUCATORS.filter((e) => e.city === city)),
    [city]
  );

  const scopedBookings = useMemo(
    () =>
      bookings.filter((b) =>
        bookingScope === 'upcoming'
          ? b.status === 'confirmed' || b.status === 'pending'
          : b.status === 'completed' || b.status === 'cancelled'
      ),
    [bookings, bookingScope]
  );

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 14, 22) }]}>
      <View style={styles.top}>
        <Text style={[styles.title, { fontSize: 24 * textScale }]}>
          {language === 'bn' ? 'কেয়ার ও বুকিং' : 'Care'}
        </Text>
        <Text style={styles.subtitle}>
          {language === 'bn'
            ? 'ভেরিফায়েড বিশেষজ্ঞ, শিক্ষক ও স্বাস্থ্য ক্যাম্প'
            : 'Verified specialists, educators, camps & bookings'}
        </Text>

        <UnderlineTabs
          activeKey={careSubTab}
          onChange={setCareSubTab}
          gap={20}
          scrollable
          tabs={tabs}
        />
      </View>

      <FadeSlideView transitionKey={`${careSubTab}_${city}_${bookingScope}`} style={{ flex: 1 }} distance={8} duration={200}>
        {careSubTab === 'professionals' ? (
          <FlashList
            data={pros}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityRow}>
                {CITIES.map((c) => {
                  const active = city === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setCity(c)}
                      style={[styles.cityChip, active && styles.cityChipActive]}
                    >
                      <Text style={[styles.cityText, active && { color: colors.textOnPrimary }]}>{c}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            }
            renderItem={({ item: pro }) => (
              <View style={[styles.card, shadow.card]}>
                <View style={styles.cardTop}>
                  <View style={[styles.avatar, { backgroundColor: pro.accentColor }]}>
                    <Text style={styles.avatarText}>{pro.avatarInitials}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.nameLine}>
                      <Text style={[styles.name, { fontSize: 15.5 * textScale }]} numberOfLines={1}>
                        {pro.name}
                      </Text>
                      <Ionicons name="shield-checkmark" size={15} color={colors.success} />
                    </View>
                    <Text style={styles.role}>
                      {language === 'bn' ? pro.roleBn : pro.roleEn}
                    </Text>
                    <Text style={styles.meta}>
                      {pro.hospital} · {pro.city}
                    </Text>
                  </View>
                </View>

                <View style={styles.chipWrap}>
                  <StatusChip label={pro.specialty} tone="info" />
                  <StatusChip label={`★ ${pro.rating.toFixed(1)} (${pro.reviewCount})`} tone="verified" />
                  {pro.onlineAvailable ? <StatusChip label="Online" tone="primary" /> : null}
                  {pro.offlineAvailable ? <StatusChip label="In-person" tone="community" /> : null}
                </View>

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.fee}>৳{pro.feeBdt}</Text>
                    <Text style={styles.slotHint}>Next: {pro.nextSlot}</Text>
                  </View>
                  <Button
                    mode="contained"
                    onPress={() => setModal({ type: 'bookingWizard', professionalId: pro.id })}
                    style={styles.bookBtn}
                    compact
                  >
                    {language === 'bn' ? 'বুক করুন' : 'Book slot'}
                  </Button>
                </View>
              </View>
            )}
          />
        ) : null}

        {careSubTab === 'educators' ? (
          <FlashList
            data={edus}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={{ gap: 10, marginBottom: 12 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityRow}>
                  {CITIES.map((c) => {
                    const active = city === c;
                    return (
                      <Pressable
                        key={c}
                        onPress={() => setCity(c)}
                        style={[styles.cityChip, active && styles.cityChipActive]}
                      >
                        <Text style={[styles.cityText, active && { color: colors.textOnPrimary }]}>{c}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <View style={styles.trustBanner}>
                  <Ionicons name="shield-checkmark-outline" size={17} color={colors.success} />
                  <Text style={styles.trustText}>
                    Identity, training, and reference verified before listing.
                  </Text>
                </View>
              </View>
            }
            renderItem={({ item: edu }) => (
              <View style={[styles.card, shadow.card]}>
                <View style={styles.cardTop}>
                  <View style={[styles.avatar, { backgroundColor: edu.accentColor }]}>
                    <Text style={styles.avatarText}>{edu.avatarInitials}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.nameLine}>
                      <Text style={[styles.name, { fontSize: 15.5 * textScale }]}>{edu.name}</Text>
                      <Ionicons name="shield-checkmark" size={15} color={colors.success} />
                    </View>
                    <Text style={styles.role}>
                      {language === 'bn' ? edu.titleBn : edu.titleEn}
                    </Text>
                    <Text style={styles.meta}>
                      {edu.area}, {edu.city} · {edu.experienceYears} yrs · ★ {edu.rating.toFixed(1)}
                    </Text>
                  </View>
                </View>

                <View style={styles.chipWrap}>
                  {edu.conditions.map((c) => (
                    <StatusChip key={c} label={c} tone="community" />
                  ))}
                </View>

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.fee}>৳{edu.hourlyBdt}/hr · ৳{edu.monthlyBdt}/mo</Text>
                    <Text style={styles.slotHint}>{edu.availability}</Text>
                  </View>
                  <Button
                    mode="contained"
                    onPress={() => setModal({ type: 'hireWizard', educatorId: edu.id })}
                    style={styles.bookBtn}
                    compact
                  >
                    {language === 'bn' ? 'নিয়োগ' : 'Request'}
                  </Button>
                </View>
              </View>
            )}
          />
        ) : null}

        {careSubTab === 'camps' ? (
          <FlashList
            data={HEALTH_CAMPS}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item: camp }) => (
              <View style={[styles.card, shadow.card]}>
                <View style={styles.campTop}>
                  <StatusChip label={`${camp.city} · ${camp.dateLabel}`} tone="info" />
                  <Text style={styles.fee}>৳{camp.feeBdt}</Text>
                </View>
                <Text style={styles.name}>
                  {language === 'bn' ? camp.titleBn : camp.titleEn}
                </Text>
                <Text style={styles.meta}>
                  {camp.venue} · {camp.timeLabel}
                </Text>
                <Text style={styles.partner}>Partner: {camp.partner}</Text>
                <View style={styles.chipWrap}>
                  {camp.services.map((srv) => (
                    <StatusChip key={srv} label={srv} tone="verified" />
                  ))}
                </View>
                <View style={styles.cardFooter}>
                  <Text style={styles.slotHint}>{camp.seatsLeft} seats left</Text>
                  <Button
                    mode="contained"
                    onPress={() =>
                      createBooking({
                        kind: 'camp',
                        providerId: camp.id,
                        providerName: camp.titleEn,
                        subtitle: camp.venue,
                        mode: 'Health Camp',
                        slotLabel: `${camp.dateLabel}, ${camp.timeLabel}`,
                        amountBdt: camp.feeBdt,
                        paymentMethod: 'Camp Subsidized',
                      })
                    }
                    style={styles.bookBtn}
                    compact
                  >
                    {language === 'bn' ? 'আসন বুক' : 'Reserve'}
                  </Button>
                </View>
              </View>
            )}
          />
        ) : null}

        {careSubTab === 'bookings' ? (
          <FlashList
            data={scopedBookings}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.scopeRow}>
                {[
                  { key: 'upcoming' as const, label: language === 'bn' ? 'আসন্ন' : 'Upcoming' },
                  { key: 'history' as const, label: language === 'bn' ? 'ইতিহাস' : 'History' },
                ].map((s) => {
                  const active = bookingScope === s.key;
                  return (
                    <Pressable
                      key={s.key}
                      onPress={() => setBookingScope(s.key)}
                      style={[styles.scopeBtn, active && styles.scopeBtnActive]}
                    >
                      <Text style={[styles.scopeText, active && styles.scopeTextActive]}>{s.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            }
            renderItem={({ item: b }) => (
              <View style={[styles.card, shadow.card]}>
                <View style={styles.campTop}>
                  <StatusChip
                    label={
                      b.status === 'confirmed'
                        ? 'Confirmed'
                        : b.status === 'pending'
                        ? 'Pending'
                        : b.status === 'completed'
                        ? 'Completed'
                        : 'Cancelled'
                    }
                    tone={
                      b.status === 'confirmed' || b.status === 'completed'
                        ? 'confirmed'
                        : b.status === 'pending'
                        ? 'pending'
                        : 'cancelled'
                    }
                  />
                  <Text style={styles.idText}>{b.id}</Text>
                </View>
                <Text style={styles.name}>{b.providerName}</Text>
                <Text style={styles.meta}>{b.subtitle}</Text>
                <Text style={styles.bookingDetail}>
                  {b.slotLabel} · {b.mode} · ৳{b.amountBdt} ({b.paymentMethod})
                </Text>

                {b.status === 'confirmed' || b.status === 'pending' ? (
                  <View style={styles.bookingActions}>
                    {b.kind === 'consultation' ? (
                      <Button
                        mode="outlined"
                        compact
                        onPress={() =>
                          setModal({
                            type: 'bookingWizard',
                            professionalId: b.providerId,
                            rescheduleBookingId: b.id,
                          })
                        }
                        style={{ borderRadius: radius.sm }}
                      >
                        Reschedule
                      </Button>
                    ) : null}
                    <Button
                      mode="text"
                      compact
                      textColor={colors.danger}
                      onPress={() => cancelBooking(b.id)}
                    >
                      Cancel
                    </Button>
                  </View>
                ) : null}
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="calendar-outline" size={28} color={colors.textTertiary} />
                <Text style={styles.emptyText}>
                  {bookingScope === 'upcoming'
                    ? 'No upcoming appointments yet.'
                    : 'No past bookings yet.'}
                </Text>
              </View>
            }
          />
        ) : null}
      </FadeSlideView>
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
    gap: 6,
  },
  title: {
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 24,
  },
  cityRow: {
    gap: 8,
    marginBottom: 12,
  },
  cityChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cityChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  cityText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.successBg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.sm,
  },
  trustText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 9,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
  },
  role: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryDark,
  },
  meta: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  partner: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fee: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.text,
  },
  slotHint: {
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  bookBtn: {
    borderRadius: radius.sm,
  },
  campTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scopeRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    padding: 4,
    borderRadius: radius.pill,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scopeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: radius.pill,
  },
  scopeBtnActive: {
    backgroundColor: colors.surface,
  },
  scopeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  scopeTextActive: {
    color: colors.primaryDark,
  },
  idText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  bookingDetail: {
    fontSize: 12.5,
    fontWeight: '500',
    color: colors.text,
  },
  bookingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 4,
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
});
