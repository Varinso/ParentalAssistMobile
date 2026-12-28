import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PROFESSIONALS } from '../data/mockData';
import { BookingRecord, PaymentMethod } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';

export function BookingWizardModal() {
  const { modal, setModal, createBooking, rescheduleBooking, setActiveTab, setCareSubTab } = useApp();
  const isOpen = modal.type === 'bookingWizard';
  const pro = isOpen ? PROFESSIONALS.find((p) => p.id === modal.professionalId) : undefined;
  const isReschedule = isOpen && Boolean(modal.rescheduleBookingId);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mode, setMode] = useState<'Online' | 'In-person'>('Online');
  const [slot, setSlot] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('bKash');
  const [receipt, setReceipt] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (!isOpen || !pro) return;
    setStep(isReschedule ? 2 : 1);
    setMode(pro.onlineAvailable ? 'Online' : 'In-person');
    setSlot(pro.slots[0] || pro.nextSlot);
    setPayment('bKash');
    setReceipt(null);
  }, [isOpen, pro, isReschedule]);

  if (!isOpen || !pro) return null;

  const close = () => setModal({ type: 'none' });

  const handleConfirm = () => {
    if (isReschedule && modal.rescheduleBookingId) {
      rescheduleBooking(modal.rescheduleBookingId, slot);
      close();
      return;
    }
    const rec = createBooking({
      kind: 'consultation',
      providerId: pro.id,
      providerName: pro.name,
      subtitle: `${pro.roleEn} · ${pro.city}`,
      mode,
      slotLabel: slot,
      amountBdt: pro.feeBdt,
      paymentMethod: payment,
    });
    setReceipt(rec);
    setStep(4);
  };

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.topPanel}>
            <View style={styles.header}>
              <Pressable onPress={close} style={styles.backIcon}>
                <Ionicons name="arrow-back" size={18} color={colors.ink} />
              </Pressable>
              <StatusChip label={isReschedule ? 'Reschedule' : `Step ${step} of 4`} tone="verified" />
            </View>
            <Text style={styles.title}>{pro.name}</Text>
            <Text style={styles.sub}>{pro.roleEn} · {pro.hospital}</Text>
            {!isReschedule ? (
              <View style={styles.stepRow}>
                {[1, 2, 3, 4].map((num) => (
                  <View key={num} style={[styles.stepDot, step >= num && styles.stepDotActive]} />
                ))}
              </View>
            ) : null}
          </View>

          <ScrollView style={styles.bodySheet} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
            {step === 1 ? (
              <View style={styles.block}>
                <Text style={styles.sectionTitle}>Choose consultation mode</Text>
                <Text style={styles.bio}>{pro.bioEn}</Text>
                <View style={styles.optionRow}>
                  {pro.onlineAvailable ? (
                    <Pressable
                      onPress={() => setMode('Online')}
                      style={[styles.modeCard, mode === 'Online' && styles.modeActive]}
                    >
                      <Ionicons name="videocam-outline" size={19} color={mode === 'Online' ? colors.surface : colors.ink} />
                      <Text style={[styles.modeText, mode === 'Online' && { color: colors.surface }]}>Online video</Text>
                      <Text style={[styles.modeSub, mode === 'Online' && { color: colors.inkOnDarkMuted }]}>Low-bandwidth ready</Text>
                    </Pressable>
                  ) : null}
                  {pro.offlineAvailable ? (
                    <Pressable
                      onPress={() => setMode('In-person')}
                      style={[styles.modeCard, mode === 'In-person' && styles.modeActive]}
                    >
                      <Ionicons name="location-outline" size={19} color={mode === 'In-person' ? colors.surface : colors.ink} />
                      <Text style={[styles.modeText, mode === 'In-person' && { color: colors.surface }]}>In-person</Text>
                      <Text style={[styles.modeSub, mode === 'In-person' && { color: colors.inkOnDarkMuted }]}>{pro.city} clinic</Text>
                    </Pressable>
                  ) : null}
                </View>
                <Pressable onPress={() => setStep(2)} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Choose time slot</Text>
                </Pressable>
              </View>
            ) : null}

            {step === 2 ? (
              <View style={styles.block}>
                <Text style={styles.sectionTitle}>{isReschedule ? 'Pick a new time slot' : 'Pick an available slot'}</Text>
                <View style={styles.slotGrid}>
                  {pro.slots.map((s) => {
                    const active = slot === s;
                    return (
                      <Pressable
                        key={s}
                        onPress={() => setSlot(s)}
                        style={[styles.slotChip, active && styles.slotActive]}
                      >
                        <Text style={[styles.slotText, active && { color: colors.surface }]}>{s}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Pressable onPress={() => (isReschedule ? handleConfirm() : setStep(3))} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>
                    {isReschedule ? 'Confirm new time' : 'Continue to payment'}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.block}>
                <Text style={styles.sectionTitle}>Payment summary (BDT)</Text>
                <View style={styles.summaryBox}>
                  <View style={styles.summaryLine}>
                    <Text style={styles.sumLabel}>Consultation ({mode})</Text>
                    <Text style={styles.sumValue}>৳{pro.feeBdt}</Text>
                  </View>
                  <View style={styles.summaryLine}>
                    <Text style={styles.sumLabel}>Time slot</Text>
                    <Text style={styles.sumValue}>{slot}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.summaryLine}>
                    <Text style={styles.sumTotalLabel}>Total payable</Text>
                    <Text style={styles.sumTotalValue}>৳{pro.feeBdt}</Text>
                  </View>
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Payment method (Sandbox)</Text>
                <View style={styles.payRow}>
                  {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => {
                    const active = payment === m;
                    return (
                      <Pressable
                        key={m}
                        onPress={() => setPayment(m)}
                        style={[styles.payChip, active && styles.modeActive]}
                      >
                        <Text style={[styles.payText, active ? { color: colors.surface } : { color: colors.ink }]}>
                          {m}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable onPress={handleConfirm} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Confirm & pay ৳{pro.feeBdt}</Text>
                </Pressable>
              </View>
            ) : null}

            {step === 4 && receipt ? (
              <View style={styles.receiptBox}>
                <View style={styles.checkCircle}>
                  <Ionicons name="checkmark" size={30} color={colors.surface} />
                </View>
                <Text style={styles.receiptTitle}>Booking confirmed</Text>
                <Text style={styles.receiptSub}>Receipt ID: {receipt.id}</Text>
                <View style={styles.receiptDetails}>
                  <Text style={styles.receiptRow}>Slot: {receipt.slotLabel}</Text>
                  <Text style={styles.receiptRow}>Mode: {receipt.mode}</Text>
                  <Text style={styles.receiptRow}>Paid via: {receipt.paymentMethod} · ৳{receipt.amountBdt}</Text>
                  <Text style={styles.receiptHint}>You can reschedule or cancel anytime in My Bookings.</Text>
                </View>
                <Pressable
                  onPress={() => {
                    close();
                    setCareSubTab('bookings');
                    setActiveTab('care');
                  }}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>View in My Bookings</Text>
                </Pressable>
              </View>
            ) : null}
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
    maxHeight: '90%',
    overflow: 'hidden',
  },
  topPanel: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    backgroundColor: colors.canvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backIcon: {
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
    marginTop: 2,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 14,
  },
  stepDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
  },
  stepDotActive: {
    backgroundColor: colors.accent,
  },
  bodySheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  block: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
  },
  bio: {
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modeCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  modeActive: {
    backgroundColor: colors.obsidian,
    borderColor: colors.obsidian,
  },
  modeText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  modeSub: {
    fontSize: 11,
    color: colors.inkMuted,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: radius.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  slotText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  summaryBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sumLabel: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  sumValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  sumTotalLabel: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink,
  },
  sumTotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: radius.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payText: {
    fontSize: 13,
    fontWeight: '800',
  },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 15,
    alignItems: 'center',
    width: '100%',
  },
  primaryBtnText: {
    color: colors.surface,
    fontSize: 14.5,
    fontWeight: '800',
  },
  receiptBox: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkCircle: {
    width: 58,
    height: 58,
    borderRadius: radius.sm,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  receiptTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.ink,
  },
  receiptSub: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.inkMuted,
    marginTop: 4,
  },
  receiptDetails: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
    marginTop: 14,
    marginBottom: 8,
  },
  receiptRow: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  receiptHint: {
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 4,
  },
});
