import React from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PROFESSIONALS, SCHOOLS_CLINICS } from '../data/mockData';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';

export function SchoolDetailModal() {
  const { modal, setModal, language, showToast } = useApp();
  if (modal.type !== 'schoolDetail') return null;

  const item = SCHOOLS_CLINICS.find((s) => s.id === modal.schoolId);
  if (!item) return null;

  const affiliatedPro = item.affiliatedProId
    ? PROFESSIONALS.find((p) => p.id === item.affiliatedProId)
    : undefined;

  const close = () => setModal({ type: 'none' });

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.topPanel}>
            <View style={styles.header}>
              <Pressable onPress={close} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={18} color={colors.ink} />
              </Pressable>
              <StatusChip
                label={item.verified ? 'Admin-Verified' : 'Community'}
                tone={item.verified ? 'verified' : 'pending'}
              />
            </View>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.sub}>
              {item.type} · {item.area}, {item.city} · Ages {item.ageRange}
            </Text>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
            <Text style={styles.desc}>{language === 'bn' ? item.descriptionBn : item.descriptionEn}</Text>

            <View style={styles.tagsWrap}>
              {item.conditions.map((c) => (
                <View key={c} style={styles.tag}>
                  <Text style={styles.tagText}>{c}</Text>
                </View>
              ))}
            </View>

            <View style={styles.infoCard}>
              <View style={styles.infoLine}>
                <Ionicons name="location-outline" size={16} color={colors.inkMuted} />
                <Text style={styles.infoText}>{item.address}</Text>
              </View>
              <View style={styles.infoLine}>
                <Ionicons name="time-outline" size={16} color={colors.inkMuted} />
                <Text style={styles.infoText}>{item.hours}</Text>
              </View>
              <View style={styles.infoLine}>
                <Ionicons name="call-outline" size={16} color={colors.inkMuted} />
                <Text style={styles.infoText}>{item.phone}</Text>
              </View>
              <View style={styles.infoLine}>
                <Ionicons name="star" size={16} color={colors.accent} />
                <Text style={styles.infoText}>
                  {item.rating.toFixed(1)} ({item.reviewCount} parent reviews)
                </Text>
              </View>
            </View>

            {affiliatedPro ? (
              <Pressable
                onPress={() => setModal({ type: 'bookingWizard', professionalId: affiliatedPro.id })}
                style={styles.proLink}
              >
                <View style={[styles.avatar, { backgroundColor: affiliatedPro.accentColor }]}>
                  <Text style={styles.avatarText}>{affiliatedPro.avatarInitials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.proLinkLabel}>AFFILIATED SPECIALIST</Text>
                  <Text style={styles.proLinkName}>{affiliatedPro.name}</Text>
                </View>
                <View style={styles.bookPill}>
                  <Text style={styles.bookPillText}>BOOK</Text>
                </View>
              </Pressable>
            ) : null}

            <View style={styles.btnRow}>
              <Pressable
                onPress={() => {
                  const url = `https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=16/${item.lat}/${item.lng}`;
                  Linking.openURL(url).catch(() => showToast(`Coordinates: ${item.lat}, ${item.lng}`, 'info'));
                }}
                style={styles.secondaryBtn}
              >
                <Ionicons name="navigate-outline" size={16} color={colors.ink} />
                <Text style={styles.secondaryText}>Directions</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setModal({
                    type: 'composer',
                    prefillText: `Anyone have experience with ${item.name} (${item.area})?`,
                  })
                }
                style={styles.primaryBtn}
              >
                <Ionicons name="chatbox-outline" size={15} color={colors.surface} />
                <Text style={styles.primaryText}>Discuss</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,18,16,0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.canvas,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    overflow: 'hidden',
    maxHeight: '86%',
  },
  topPanel: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.xs,
    backgroundColor: colors.canvasAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  sub: {
    fontSize: 13,
    color: colors.inkMuted,
    fontWeight: '600',
    marginTop: 4,
  },
  body: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  desc: {
    fontSize: 14,
    color: colors.inkSoft,
    lineHeight: 20,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },
  tag: {
    backgroundColor: colors.canvasAlt,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.xs,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
    marginTop: 14,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: colors.ink,
    flex: 1,
  },
  proLink: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  proLinkLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.inkMuted,
    letterSpacing: 0.4,
  },
  proLinkName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  bookPill: {
    backgroundColor: colors.obsidian,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.xs,
  },
  bookPillText: {
    color: colors.inkOnDark,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 14,
  },
  primaryText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.surface,
  },
});
