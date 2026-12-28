import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EDUCATORS } from '../data/mockData';
import { PaymentMethod } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';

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
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.topPanel}>
            <View style={styles.header}>
              <Pressable onPress={close} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={18} color={colors.ink} />
              </Pressable>
              <StatusChip label="BG Checked" tone="verified" />
            </View>
            <Text style={styles.name}>{edu.name}</Text>
            <Text style={styles.sub}>{edu.titleEn} · {edu.area}</Text>
          </View>

          <View style={styles.body}>
            {doneId ? (
              <View style={styles.doneBox}>
                <View style={styles.check}>
                  <Ionicons name="checkmark" size={28} color={colors.surface} />
                </View>
                <Text style={styles.doneTitle}>Request submitted ({doneId})</Text>
                <Text style={styles.doneSub}>
                  Status: Pending · {edu.name} will confirm interview timing before payment is captured.
                </Text>
                <Pressable
                  onPress={() => {
                    close();
                    setCareSubTab('bookings');
                    setActiveTab('care');
                  }}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Track in My Bookings</Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                <Text style={styles.label}>Hiring option</Text>
                <View style={styles.planRow}>
                  <Pressable
                    onPress={() => setPlan('Hourly')}
                    style={[styles.planCard, plan === 'Hourly' && styles.planActive]}
                  >
                    <Text style={[styles.planTitle, plan === 'Hourly' && { color: colors.inkOnDarkMuted }]}>Hourly</Text>
                    <Text style={[styles.planPrice, plan === 'Hourly' && { color: colors.surface }]}>৳{edu.hourlyBdt}/hr</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setPlan('Monthly')}
                    style={[styles.planCard, plan === 'Monthly' && styles.planActive]}
                  >
                    <Text style={[styles.planTitle, plan === 'Monthly' && { color: colors.inkOnDarkMuted }]}>Monthly</Text>
                    <Text style={[styles.planPrice, plan === 'Monthly' && { color: colors.surface }]}>৳{edu.monthlyBdt}/mo</Text>
                  </Pressable>
                </View>

                <Text style={styles.label}>Support notes (optional)</Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="e.g., 4 yrs, sensory-friendly afternoon tutoring"
                  placeholderTextColor={colors.inkMuted}
                  style={styles.input}
                />

                <Text style={styles.label}>Preferred payment rail</Text>
                <View style={styles.payRow}>
                  {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setPayment(m)}
                      style={[styles.payChip, payment === m && styles.planActive]}
                    >
                      <Text style={[styles.payText, payment === m && { color: colors.surface }]}>{m}</Text>
                    </Pressable>
                  ))}
                </View>

                <Pressable onPress={handleRequest} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Send hire request · ৳{price}</Text>
                </Pressable>
              </View>
            )}
          </View>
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
  },
  topPanel: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
  },
  sub: {
    fontSize: 13,
    color: colors.inkMuted,
    marginTop: 2,
  },
  body: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: 20,
    paddingBottom: 28,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  planRow: {
    flexDirection: 'row',
    gap: 10,
  },
  planCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  planActive: {
    backgroundColor: colors.obsidian,
    borderColor: colors.obsidian,
  },
  planTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkMuted,
  },
  planPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 3,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink,
  },
  primaryBtn: {
    marginTop: 6,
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
  doneBox: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  check: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
  },
  doneSub: {
    fontSize: 13,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 8,
  },
});
