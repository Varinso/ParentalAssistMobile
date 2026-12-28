import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { EDUCATORS, HEALTH_CAMPS, PROFESSIONALS } from '../data/mockData';
import { CareSubTab } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { StatusChip } from '../components/StatusChip';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';

export function CareScreen() {
  const {
    language,
    careSubTab,
    setCareSubTab,
    setModal,
    bookings,
    cancelBooking,
    createBooking,
  } = useApp();
  const insets = useSafeAreaInsets();
  const [city, setCity] = useState<'All' | 'Dhaka' | 'Chattogram' | 'Sylhet'>('All');

  const tabs: Array<{ key: CareSubTab; label: string }> = [
    { key: 'professionals', label: language === 'bn' ? 'ডাক্তার' : 'Doctors' },
    { key: 'educators', label: language === 'bn' ? 'শিক্ষক' : 'Educators' },
    { key: 'camps', label: language === 'bn' ? 'ক্যাম্প' : 'Camps' },
    { key: 'bookings', label: language === 'bn' ? 'বুকিং' : 'Bookings' },
  ];

  const pros = city === 'All' ? PROFESSIONALS : PROFESSIONALS.filter((p) => p.city === city);
  const edus = city === 'All' ? EDUCATORS : EDUCATORS.filter((e) => e.city === city);

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 16, 24) }]}>
      <View style={styles.top}>
        <Text style={styles.title}>{language === 'bn' ? 'সেবা ও বুকিং' : 'Care'}</Text>

        {/* Smooth sliding underline tabs */}
        <UnderlineTabs
          activeKey={careSubTab}
          onChange={setCareSubTab}
          gap={20}
          tabs={tabs.map((item) => ({
            key: item.key,
            label: `${item.label}${item.key === 'bookings' && bookings.length > 0 ? ` (${bookings.length})` : ''}`,
          }))}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeSlideView transitionKey={`${careSubTab}_${city}`} distance={10} duration={200}>
        {careSubTab === 'professionals' || careSubTab === 'educators' ? (
          <View style={styles.cityRow}>
            {(['All', 'Dhaka', 'Chattogram', 'Sylhet'] as const).map((c) => {
              const active = city === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCity(c)}
                  style={[styles.cityChip, active && styles.cityActive]}
                >
                  <Text style={[styles.cityText, active && { color: colors.surface }]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {careSubTab === 'professionals' ? (
          <View style={styles.list}>
            {pros.map((pro) => (
              <Pressable
                key={pro.id}
                onPress={() => setModal({ type: 'bookingWizard', professionalId: pro.id })}
                style={[styles.card, shadow.card]}
              >
                <View style={[styles.avatar, { backgroundColor: pro.accentColor }]}>
                  <Text style={styles.avatarText}>{pro.avatarInitials}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.nameLine}>
                    <Text style={styles.name}>{pro.name}</Text>
                    <Ionicons name="checkmark-circle" size={14} color={colors.verified} />
                  </View>
                  <Text style={styles.meta}>{language === 'bn' ? pro.roleBn : pro.roleEn}</Text>
                  <Text style={styles.sub}>
                    {pro.city} · ৳{pro.feeBdt} · {pro.rating.toFixed(1)}★
                  </Text>
                </View>
                <Text style={styles.actionText}>Book</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {careSubTab === 'educators' ? (
          <View style={styles.list}>
            {edus.map((edu) => (
              <Pressable
                key={edu.id}
                onPress={() => setModal({ type: 'hireWizard', educatorId: edu.id })}
                style={[styles.card, shadow.card]}
              >
                <View style={[styles.avatar, { backgroundColor: edu.accentColor }]}>
                  <Text style={styles.avatarText}>{edu.avatarInitials}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.nameLine}>
                    <Text style={styles.name}>{edu.name}</Text>
                    <Ionicons name="checkmark-circle" size={14} color={colors.verified} />
                  </View>
                  <Text style={styles.meta}>{language === 'bn' ? edu.titleBn : edu.titleEn}</Text>
                  <Text style={styles.sub}>
                    {edu.area} · ৳{edu.hourlyBdt}/hr
                  </Text>
                </View>
                <Text style={styles.actionText}>Hire</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {careSubTab === 'camps' ? (
          <View style={styles.list}>
            {HEALTH_CAMPS.map((camp) => (
              <View key={camp.id} style={[styles.campCard, shadow.card]}>
                <View style={{ gap: 4 }}>
                  <Text style={styles.campDate}>
                    {camp.dateLabel} · {camp.timeLabel}
                  </Text>
                  <Text style={styles.name}>{language === 'bn' ? camp.titleBn : camp.titleEn}</Text>
                  <Text style={styles.meta}>{camp.venue}</Text>
                </View>
                <View style={styles.campFooter}>
                  <Text style={styles.price}>৳{camp.feeBdt} · {camp.seatsLeft} seats left</Text>
                  <Pressable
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
                  >
                    <Text style={styles.bookBtnText}>Reserve</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {careSubTab === 'bookings' ? (
          <View style={styles.list}>
            {bookings.length === 0 ? (
              <Text style={styles.emptyText}>No bookings yet.</Text>
            ) : (
              bookings.map((b) => (
                <View key={b.id} style={[styles.campCard, shadow.card]}>
                  <View style={styles.campFooterNoTop}>
                    <StatusChip
                      label={b.status === 'confirmed' ? 'Confirmed' : b.status === 'pending' ? 'Pending' : 'Cancelled'}
                      tone={b.status === 'confirmed' ? 'confirmed' : b.status === 'pending' ? 'pending' : 'cancelled'}
                    />
                    <Text style={styles.idText}>{b.id}</Text>
                  </View>
                  <View style={{ gap: 2 }}>
                    <Text style={styles.name}>{b.providerName}</Text>
                    <Text style={styles.meta}>{b.slotLabel} · {b.mode} · ৳{b.amountBdt}</Text>
                  </View>
                  {b.status !== 'cancelled' ? (
                    <View style={styles.bookingBtns}>
                      {b.kind === 'consultation' ? (
                        <Pressable
                          onPress={() =>
                            setModal({
                              type: 'bookingWizard',
                              professionalId: b.providerId,
                              rescheduleBookingId: b.id,
                            })
                          }
                        >
                          <Text style={styles.linkAction}>Reschedule</Text>
                        </Pressable>
                      ) : null}
                      <Pressable onPress={() => cancelBooking(b.id)}>
                        <Text style={styles.cancelAction}>Cancel</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </View>
        ) : null}
        </FadeSlideView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  top: {
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  tabs: {
    flexDirection: 'row',
    gap: 20,
  },
  tabItem: {
    gap: 9,
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: colors.inkMuted,
  },
  tabTextActive: {
    fontWeight: '700',
    color: colors.ink,
  },
  underline: {
    height: 2,
    backgroundColor: colors.ink,
    borderRadius: 1,
  },
  underlineSpace: {
    height: 2,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 28,
  },
  cityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.canvasAlt,
  },
  cityActive: {
    backgroundColor: colors.obsidian,
  },
  cityText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontSize: 15.5,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  sub: {
    fontSize: 12.5,
    color: colors.inkSoft,
    marginTop: 2,
  },
  actionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.accent,
  },
  campCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 12,
  },
  campDate: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentText,
  },
  campFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.canvas,
  },
  campFooterNoTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  bookBtn: {
    backgroundColor: colors.obsidian,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.xs,
  },
  bookBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.surface,
  },
  idText: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '600',
  },
  bookingBtns: {
    flexDirection: 'row',
    gap: 18,
    paddingTop: 6,
  },
  linkAction: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  cancelAction: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  emptyText: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: 40,
  },
});
