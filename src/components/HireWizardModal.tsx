import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, TextInput } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { EDUCATORS } from '../data/mockData';
import { PaymentMethod } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';
import { AppBottomSheet } from './AppBottomSheet';

export function HireWizardModal() {
  const { modal, setModal, createBooking, setCareSubTab, setActiveTab } = useApp();
  const isOpen = modal.type === 'hireWizard';
  const edu = isOpen ? EDUCATORS.find((e) => e.id === modal.educatorId) : undefined;

  const [plan, setPlan] = useState<'Hourly' | 'Monthly'>('Hourly');
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('bKash');
  const [doneId, setDoneId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPlan('Hourly');
    setNote('');
    setDoneId(null);
  }, [isOpen]);

  if (!isOpen || !edu) return null;

  const close = () => setModal({ type: 'none' });
  const price = plan === 'Hourly' ? edu.hourlyBdt : edu.monthlyBdt;

  const handleRequest = () => {
    const rec = createBooking({
      kind: 'hire',
      providerId: edu.id,
      providerName: edu.name,
      subtitle: `${edu.titleEn} · ${edu.area}`,
      mode: plan,
      slotLabel: edu.availability,
      amountBdt: price,
      paymentMethod: payment,
    });
    setDoneId(rec.id);
  };

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={edu.name}
      subtitle={`${edu.titleEn} · ${edu.area}`}
      headerRight={<StatusChip label="BG Verified" tone="verified" />}
    >
      {doneId ? (
        <View style={styles.doneBox}>
          <View style={styles.check}>
            <Ionicons name="checkmark" size={28} color={colors.success} />
          </View>
          <Text style={styles.doneTitle}>Request sent ({doneId})</Text>
          <Text style={styles.doneSub}>
            Status: Pending · {edu.name} will confirm interview timing before any payment.
          </Text>
          <Button
            mode="contained"
            onPress={() => {
              close();
              setCareSubTab('bookings');
              setActiveTab('care');
            }}
            style={styles.primaryBtn}
          >
            Track in Bookings
          </Button>
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.label}>Hiring option</Text>
          <View style={styles.planRow}>
            <Pressable
              onPress={() => setPlan('Hourly')}
              style={[styles.planCard, plan === 'Hourly' && styles.planActive]}
            >
              <Text style={[styles.planTitle, plan === 'Hourly' && { color: '#DBEAFE' }]}>Hourly</Text>
              <Text style={[styles.planPrice, plan === 'Hourly' && { color: colors.textOnPrimary }]}>
                ৳{edu.hourlyBdt}/hr
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setPlan('Monthly')}
              style={[styles.planCard, plan === 'Monthly' && styles.planActive]}
            >
              <Text style={[styles.planTitle, plan === 'Monthly' && { color: '#DBEAFE' }]}>Monthly</Text>
              <Text style={[styles.planPrice, plan === 'Monthly' && { color: colors.textOnPrimary }]}>
                ৳{edu.monthlyBdt}/mo
              </Text>
            </Pressable>
          </View>

          <TextInput
            mode="outlined"
            label="Support notes (optional)"
            placeholder="e.g., Afternoon speech & sensory play"
            value={note}
            onChangeText={setNote}
          />

          <Text style={styles.label}>Preferred payment rail</Text>
          <View style={styles.payRow}>
            {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => (
              <Pressable
                key={m}
                onPress={() => setPayment(m)}
                style={[styles.payChip, payment === m && styles.planActive]}
              >
                <Text style={[styles.payText, payment === m && { color: colors.textOnPrimary }]}>{m}</Text>
              </Pressable>
            ))}
          </View>

          <Button mode="contained" onPress={handleRequest} style={styles.primaryBtn}>
            Send request · ৳{price}
          </Button>
        </View>
      )}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  planRow: {
    flexDirection: 'row',
    gap: 10,
  },
  planCard: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
  },
  planActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  planTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  planPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  primaryBtn: {
    marginTop: 4,
    borderRadius: radius.sm,
    width: '100%',
  },
  doneBox: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  check: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.text,
  },
  doneSub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
