import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { PROFESSIONALS, SCHOOLS_CLINICS } from '../data/mockData';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';
import { AppBottomSheet } from './AppBottomSheet';

export function SchoolDetailModal() {
  const { modal, setModal, language, savedSchoolIds, toggleSaveSchool, showToast } = useApp();
  if (modal.type !== 'schoolDetail') return null;

  const item = SCHOOLS_CLINICS.find((s) => s.id === modal.schoolId);
  if (!item) return null;

  const saved = savedSchoolIds.includes(item.id);
  const affiliatedPro = item.affiliatedProId
    ? PROFESSIONALS.find((p) => p.id === item.affiliatedProId)
    : undefined;

  const close = () => setModal({ type: 'none' });

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={item.name}
      subtitle={`${item.type} · ${item.area}, ${item.city} · Ages ${item.ageRange}`}
      headerRight={
        <Pressable onPress={() => toggleSaveSchool(item.id)} hitSlop={8} style={styles.saveBtn}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={saved ? colors.primary : colors.textSecondary}
          />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <StatusChip
          label={item.verified ? 'Admin-verified' : 'Community-submitted'}
          tone={item.verified ? 'verified' : 'community'}
          icon={item.verified ? 'shield-checkmark' : undefined}
        />

        <Text style={styles.desc}>
          {language === 'bn' ? item.descriptionBn : item.descriptionEn}
        </Text>

        <View style={styles.tagsWrap}>
          {item.conditions.map((c) => (
            <StatusChip key={c} label={c} tone="info" />
          ))}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoLine}>
            <Ionicons name="location-outline" size={16} color={colors.primary} />
            <Text style={styles.infoText}>{item.address}</Text>
          </View>
          <View style={styles.infoLine}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <Text style={styles.infoText}>{item.hours}</Text>
          </View>
          <View style={styles.infoLine}>
            <Ionicons name="call-outline" size={16} color={colors.primary} />
            <Text style={styles.infoText}>{item.phone}</Text>
          </View>
          <View style={styles.infoLine}>
            <Ionicons name="star" size={16} color="#D97706" />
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
              <Text style={styles.proLinkLabel}>Affiliated specialist</Text>
              <Text style={styles.proLinkName}>{affiliatedPro.name}</Text>
            </View>
            <StatusChip label="Book" tone="dark" />
          </Pressable>
        ) : null}

        <View style={styles.btnRow}>
          <Button
            mode="outlined"
            icon="navigation-outline"
            onPress={() => {
              const url = `https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=16/${item.lat}/${item.lng}`;
              Linking.openURL(url).catch(() => showToast(`${item.lat}, ${item.lng}`, 'info'));
            }}
            style={styles.flexBtn}
          >
            Directions
          </Button>
          <Button
            mode="contained"
            icon="chat-outline"
            onPress={() =>
              setModal({
                type: 'composer',
                prefillText: `Anyone have experience with ${item.name} (${item.area})?`,
              })
            }
            style={styles.flexBtn}
          >
            Discuss
          </Button>
        </View>
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  saveBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 12,
    paddingBottom: 6,
  },
  desc: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  infoCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    padding: 13,
    gap: 9,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
  },
  proLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryLight,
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
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  proLinkLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  proLinkName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  flexBtn: {
    flex: 1,
    borderRadius: radius.sm,
  },
});
