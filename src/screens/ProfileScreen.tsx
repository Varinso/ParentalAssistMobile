import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Dialog, Portal, Switch, TextInput } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { PrivacyLevel } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { AppBottomSheet } from '../components/AppBottomSheet';
import { StatusChip } from '../components/StatusChip';

export function ProfileScreen() {
  const {
    language,
    setLanguage,
    largeText,
    toggleLargeText,
    textScale,
    parentProfile,
    updateParentProfile,
    childrenProfiles,
    activeChildId,
    setActiveChildId,
    addChildProfile,
    notificationPrefs,
    toggleNotificationPref,
    privacyPrefs,
    updatePrivacyPrefs,
    posts,
    videos,
    guides,
    savedSchoolIds,
    bookings,
    setActiveTab,
    setCareSubTab,
    setDiscoverSubTab,
    showToast,
  } = useApp();
  const insets = useSafeAreaInsets();

  const [editParentOpen, setEditParentOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(parentProfile.name);
  const [phoneDraft, setPhoneDraft] = useState(parentProfile.phone);
  const [cityDraft, setCityDraft] = useState(parentProfile.city);

  const [addChildOpen, setAddChildOpen] = useState(false);
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('');
  const [childFocus, setChildFocus] = useState('');

  const [helpDialogVisible, setHelpDialogVisible] = useState(false);

  const savedCount =
    posts.filter((p) => p.saved).length +
    videos.filter((v) => v.saved).length +
    guides.filter((g) => g.saved).length +
    savedSchoolIds.length;

  const openEditParent = () => {
    setNameDraft(parentProfile.name);
    setPhoneDraft(parentProfile.phone);
    setCityDraft(parentProfile.city);
    setEditParentOpen(true);
  };

  const handleSaveParent = () => {
    updateParentProfile({
      name: nameDraft.trim() || parentProfile.name,
      phone: phoneDraft.trim() || parentProfile.phone,
      city: cityDraft.trim() || parentProfile.city,
    });
    setEditParentOpen(false);
  };

  const handleAddChild = () => {
    if (!childName.trim()) return;
    addChildProfile({ name: childName, ageLabel: childAge, focus: childFocus });
    setChildName('');
    setChildAge('');
    setChildFocus('');
    setAddChildOpen(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 14, 22), paddingBottom: 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { fontSize: 24 * textScale }]}>
        {language === 'bn' ? 'প্রোফাইল ও সেটিংস' : 'Profile'}
      </Text>

      {/* Parent Profile Card */}
      <View style={[styles.card, shadow.card]}>
        <View style={styles.profileTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{parentProfile.name.slice(0, 2).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.parentName, { fontSize: 17 * textScale }]}>{parentProfile.name}</Text>
            <Text style={styles.meta}>{parentProfile.relation}</Text>
            <Text style={styles.meta}>{parentProfile.city}</Text>
          </View>
          <Button mode="outlined" compact onPress={openEditParent} style={{ borderRadius: radius.pill }}>
            Edit
          </Button>
        </View>

        <View style={styles.statsRow}>
          <Pressable
            onPress={() => {
              setCareSubTab('bookings');
              setActiveTab('care');
            }}
            style={styles.statTile}
          >
            <Text style={styles.statNum}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setDiscoverSubTab('schools');
              setActiveTab('discover');
            }}
            style={styles.statTile}
          >
            <Text style={styles.statNum}>{savedCount}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </Pressable>
          <Pressable style={styles.statTile}>
            <Text style={styles.statNum}>{childrenProfiles.length}</Text>
            <Text style={styles.statLabel}>Children</Text>
          </Pressable>
        </View>
      </View>

      {/* Child Profiles */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Child profiles</Text>
          <Pressable onPress={() => setAddChildOpen(true)} hitSlop={8}>
            <Text style={styles.sectionAction}>+ Add child</Text>
          </Pressable>
        </View>

        <View style={[styles.groupCard, shadow.card]}>
          {childrenProfiles.map((ch, idx) => {
            const active = ch.id === activeChildId;
            return (
              <React.Fragment key={ch.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <Pressable onPress={() => setActiveChildId(ch.id)} style={styles.groupRow}>
                  <View style={[styles.childAvatar, { backgroundColor: ch.avatarBg }]}>
                    <Text style={styles.childInitials}>{ch.avatarInitials}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.rowTitle}>{ch.name}</Text>
                    <Text style={styles.rowSub}>{ch.ageLabel}</Text>
                  </View>
                  {active ? <StatusChip label="Active" tone="info" /> : null}
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal information</Text>
        <View style={[styles.groupCard, shadow.card]}>
          <View style={styles.groupRow}>
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowSub}>Email</Text>
              <Text style={styles.rowTitle}>{parentProfile.email}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.groupRow}>
            <Ionicons name="call-outline" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowSub}>Phone</Text>
              <Text style={styles.rowTitle}>{parentProfile.phone}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Language & Accessibility */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Language & accessibility</Text>
        <View style={[styles.groupCard, shadow.card]}>
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>App language</Text>
              <Text style={styles.rowSub}>Switch between English & বাংলা</Text>
            </View>
            <View style={styles.langToggle}>
              <Pressable
                onPress={() => setLanguage('en')}
                style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'en' && { color: colors.textOnPrimary }]}>EN</Text>
              </Pressable>
              <Pressable
                onPress={() => setLanguage('bn')}
                style={[styles.langBtn, language === 'bn' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'bn' && { color: colors.textOnPrimary }]}>বাংলা</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Larger text</Text>
              <Text style={styles.rowSub}>Easier reading across screens</Text>
            </View>
            <Switch value={largeText} onValueChange={toggleLargeText} color={colors.primary} />
          </View>
        </View>
      </View>

      {/* Notification Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={[styles.groupCard, shadow.card]}>
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Appointment reminders</Text>
              <Text style={styles.rowSub}>Slot confirmations & updates</Text>
            </View>
            <Switch
              value={notificationPrefs.appointments}
              onValueChange={() => toggleNotificationPref('appointments')}
              color={colors.primary}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Community replies</Text>
              <Text style={styles.rowSub}>When parents or specialists reply</Text>
            </View>
            <Switch
              value={notificationPrefs.communityReplies}
              onValueChange={() => toggleNotificationPref('communityReplies')}
              color={colors.primary}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Local health camps</Text>
              <Text style={styles.rowSub}>Upcoming check-up camps near you</Text>
            </View>
            <Switch
              value={notificationPrefs.healthCamps}
              onValueChange={() => toggleNotificationPref('healthCamps')}
              color={colors.primary}
            />
          </View>
        </View>
      </View>

      {/* Privacy Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        <View style={[styles.groupCard, shadow.card]}>
          <View style={styles.groupRowCol}>
            <Text style={styles.rowTitle}>Default post visibility</Text>
            <View style={styles.privacyRow}>
              {(['public', 'pro_only', 'anonymous'] as PrivacyLevel[]).map((level) => {
                const active = privacyPrefs.defaultPostPrivacy === level;
                return (
                  <Pressable
                    key={level}
                    onPress={() => updatePrivacyPrefs({ defaultPostPrivacy: level })}
                    style={[styles.privPill, active && styles.privPillActive]}
                  >
                    <Text style={[styles.privText, active && { color: colors.textOnPrimary }]}>
                      {level === 'public' ? 'Public' : level === 'pro_only' ? 'Pro only' : 'Anonymous'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.groupRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Hide phone from listings</Text>
              <Text style={styles.rowSub}>Only share after booking confirmation</Text>
            </View>
            <Switch
              value={privacyPrefs.hidePhoneFromProviders}
              onValueChange={() =>
                updatePrivacyPrefs({ hidePhoneFromProviders: !privacyPrefs.hidePhoneFromProviders })
              }
              color={colors.primary}
            />
          </View>
        </View>
      </View>

      {/* Help, Support & Account */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support & account</Text>
        <View style={[styles.groupCard, shadow.card]}>
          <Pressable onPress={() => setHelpDialogVisible(true)} style={styles.groupRow}>
            <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Help & support</Text>
              <Text style={styles.rowSub}>Family helpline & FAQs</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            onPress={() => showToast('Account & sync will connect in backend phase', 'info')}
            style={styles.groupRow}
          >
            <Ionicons name="shield-outline" size={20} color={colors.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Account settings</Text>
              <Text style={styles.rowSub}>Stored locally on this device</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>
      </View>

      {/* Edit Parent Bottom Sheet */}
      <AppBottomSheet
        visible={editParentOpen}
        onClose={() => setEditParentOpen(false)}
        title="Edit profile"
        subtitle="Saved locally on your device"
      >
        <View style={{ gap: 12 }}>
          <TextInput mode="outlined" label="Full name" value={nameDraft} onChangeText={setNameDraft} />
          <TextInput mode="outlined" label="Phone" value={phoneDraft} onChangeText={setPhoneDraft} />
          <TextInput mode="outlined" label="City / Area" value={cityDraft} onChangeText={setCityDraft} />
          <Button mode="contained" onPress={handleSaveParent} style={styles.sheetBtn}>
            Save changes
          </Button>
        </View>
      </AppBottomSheet>

      {/* Add Child Bottom Sheet */}
      <AppBottomSheet
        visible={addChildOpen}
        onClose={() => setAddChildOpen(false)}
        title="Add child profile"
        subtitle="Personalize routines and tips"
      >
        <View style={{ gap: 12 }}>
          <TextInput mode="outlined" label="Child's name" value={childName} onChangeText={setChildName} />
          <TextInput
            mode="outlined"
            label="Age & stage (e.g. 5 yrs · Preschool)"
            value={childAge}
            onChangeText={setChildAge}
          />
          <TextInput
            mode="outlined"
            label="Focus areas (comma separated)"
            value={childFocus}
            onChangeText={setChildFocus}
          />
          <Button
            mode="contained"
            disabled={!childName.trim()}
            onPress={handleAddChild}
            style={styles.sheetBtn}
          >
            Add child
          </Button>
        </View>
      </AppBottomSheet>

      {/* React Native Paper Dialog for Help & Support */}
      <Portal>
        <Dialog visible={helpDialogVisible} onDismiss={() => setHelpDialogVisible(false)}>
          <Dialog.Title>Parental Assist Support</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogText}>
              Family helpline: +880 9612-000111 (demo){'\n'}
              Hours: Sat–Thu, 9:00 AM – 9:00 PM{'\n\n'}
              Note: Development summaries in this app are parenting reflection tools and not medical diagnoses.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setHelpDialogVisible(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 18,
    gap: 18,
  },
  pageTitle: {
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 14,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  parentName: {
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  section: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingHorizontal: 2,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 12,
  },
  groupRowCol: {
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 10,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 15,
  },
  childAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childInitials: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.text,
  },
  rowSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  langBtnActive: {
    backgroundColor: colors.primary,
  },
  langText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  privacyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  privPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  privPillActive: {
    backgroundColor: colors.primary,
  },
  privText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sheetBtn: {
    marginTop: 6,
    borderRadius: radius.sm,
  },
  dialogText: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
