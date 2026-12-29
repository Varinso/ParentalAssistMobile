import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SchoolClinic } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { buildLeafletHtml } from './leafletHtml';

interface Props {
  items: SchoolClinic[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SchoolMapCanvas({ items, selectedId, onSelect }: Props) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const initialHtml = useMemo(() => buildLeafletHtml(items, selectedId), []);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        type: 'UPDATE_PINS',
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          type: item.type,
          area: item.area,
          city: item.city,
          verified: item.verified,
          lat: item.lat,
          lng: item.lng,
          rating: item.rating,
        })),
        selectedId,
      }),
      '*'
    );
  }, [items, selectedId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.type === 'SELECT_PIN' && typeof data.id === 'string') {
          onSelect(data.id);
        }
      } catch {
        // Ignore unrelated browser messages
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onSelect]);

  return (
    <View style={styles.container}>
      {React.createElement('iframe', {
        ref: iframeRef,
        srcDoc: initialHtml,
        title: 'Schools and clinics map',
        style: {
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
        },
        sandbox: 'allow-scripts allow-same-origin',
      })}

      <View pointerEvents="none" style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primaryDark }]} />
          <Text style={styles.legendText}>Verified</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.textSecondary }]} />
          <Text style={styles.legendText}>Community</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 260,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primaryLight,
    position: 'relative',
  },
  legend: {
    position: 'absolute',
    left: 10,
    top: 10,
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text,
  },
});
