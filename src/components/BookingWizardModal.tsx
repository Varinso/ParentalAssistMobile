import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { PROFESSIONALS } from '../data/mockData';
import { BookingRecord, PaymentMethod } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';
import { AppBottomSheet } from './AppBottomSheet';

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
    <AppBottomSheet
      visible
      onClose={close}
      title={pro.name}
      subtitle={`${pro.roleEn} · ${pro.hospital}`}
      headerRight={
        <StatusChip
          label={isReschedule ? 'Reschedule' : `Step ${step}/4`}
          tone="info"
        />
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {!isReschedule ? (
          <View style={styles.stepRow}>
            {[1, 2, 3, 4].map((num) => (
              <View key={num} style={[styles.stepDot, step >= num && styles.stepDotActive]} />
            ))}
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.block}>
            <StatusChip label={`Verified · ${pro.licenseId}`} tone="verified" icon="shield-checkmark" />
            <Text style={styles.bio}>{pro.bioEn}</Text>
            <Text style={styles.label}>Consultation mode</Text>
            <View style={styles.optionRow}>
              {pro.onlineAvailable ? (
                <Pressable
                  onPress={() => setMode('Online')}
                  style={[styles.modeCard, mode === 'Online' && styles.modeActive]}
                >
                  <Ionicons
                    name="videocam-outline"
                    size={20}
                    color={mode === 'Online' ? colors.textOnPrimary : colors.primary}
                  />
                  <Text style={[styles.modeText, mode === 'Online' && { color: colors.textOnPrimary }]}>Online video</Text>
                  <Text style={[styles.modeSub, mode === 'Online' && { color: '#DBEAFE' }]}>Low-bandwidth</Text>
                </Pressable>
              ) : null}
              {pro.offlineAvailable ? (
                <Pressable
                  onPress={() => setMode('In-person')}
                  style={[styles.modeCard, mode === 'In-person' && styles.modeActive]}
                >
                  <Ionicons
                    name="location-outline"
                    size={20}
                    color={mode === 'In-person' ? colors.textOnPrimary : colors.primary}
                  />
                  <Text style={[styles.modeText, mode === 'In-person' && { color: colors.textOnPrimary }]}>In-person</Text>
                  <Text style={[styles.modeSub, mode === 'In-person' && { color: '#DBEAFE' }]}>{pro.city}</Text>
                </Pressable>
              ) : null}
            </View>
            <Button mode="contained" onPress={() => setStep(2)} style={styles.primaryBtn}>
              Choose time slot
            </Button>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.block}>
            <Text style={styles.label}>{isReschedule ? 'Pick a new time slot' : 'Available slots'}</Text>
            <View style={styles.slotGrid}>
              {pro.slots.map((s) => {
                const active = slot === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setSlot(s)}
                    style={[styles.slotChip, active && styles.slotActive]}
                  >
                    <Text style={[styles.slotText, active && { color: colors.textOnPrimary }]}>{s}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Button
              mode="contained"
              onPress={() => (isReschedule ? handleConfirm() : setStep(3))}
              style={styles.primaryBtn}
            >
              {isReschedule ? 'Confirm new time' : 'Continue to payment'}
            </Button>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.block}>
            <View style={styles.summaryBox}>
              <View style={styles.sumLine}>
                <Text style={styles.sumLabel}>Consultation ({mode})</Text>
                <Text style={styles.sumVal}>৳{pro.feeBdt}</Text>
              </View>
              <View style={styles.sumLine}>
                <Text style={styles.sumLabel}>Time slot</Text>
                <Text style={styles.sumVal}>{slot}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.sumLine}>
                <Text style={styles.sumTotalLabel}>Total (BDT)</Text>
                <Text style={styles.sumTotalVal}>৳{pro.feeBdt}</Text>
              </View>
            </View>

            <Text style={styles.label}>Payment method (demo sandbox)</Text>
            <View style={styles.payRow}>
              {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => {
                const active = payment === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setPayment(m)}
                    style={[styles.payChip, active && styles.modeActive]}
                  >
                    <Text style={[styles.payText, active ? { color: colors.textOnPrimary } : { color: colors.text }]}>
                      {m}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Button mode="contained" onPress={handleConfirm} style={styles.primaryBtn}>
              Confirm booking · ৳{pro.feeBdt}
            </Button>
          </View>
        ) : null}

        {step === 4 && receipt ? (
          <View style={styles.receiptBox}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={28} color={colors.success} />
            </View>
            <Text style={styles.receiptTitle}>Booking confirmed</Text>
            <Text style={styles.receiptSub}>Receipt ID: {receipt.id}</Text>
            <View style={styles.summaryBox}>
              <Text style={styles.receiptRow}>Slot: {receipt.slotLabel}</Text>
              <Text style={styles.receiptRow}>Mode: {receipt.mode}</Text>
              <Text style={styles.receiptRow}>Payment: {receipt.paymentMethod} · ৳{receipt.amountBdt}</Text>
            </View>
            <Button
              mode="contained"
              onPress={() => {
                close();
                setCareSubTab('bookings');
                setActiveTab('care');
              }}
              style={[styles.primaryBtn, { width: '100%' }]}
            >
              View in Bookings
            </Button>
          </View>
        ) : null}
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 14,
    paddingBottom: 6,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 6,
  },
  stepDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  block: {
    gap: 12,
  },
  bio: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modeCard: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    gap: 4,
  },
  modeActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
  },
  modeSub: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text,
  },
  summaryBox: {
    width: '100%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    padding: 14,
    gap: 7,
  },
  sumLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sumLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  sumVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  sumTotalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  sumTotalVal: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payText: {
    fontSize: 13,
    fontWeight: '700',
  },
  primaryBtn: {
    borderRadius: radius.sm,
    marginTop: 4,
  },
  receiptBox: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  checkCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  receiptSub: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  receiptRow: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
  },
});
