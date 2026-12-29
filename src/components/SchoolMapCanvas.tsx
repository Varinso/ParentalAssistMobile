import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { SchoolClinic } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { buildLeafletHtml } from './leafletHtml';

interface Props {
  items: SchoolClinic[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SchoolMapCanvas({ items, selectedId, onSelect }: Props) {
  const webRef = useRef<WebView | null>(null);
  const WebViewComponent = WebView as React.ComponentType<any>;
  const initialHtml = useMemo(() => buildLeafletHtml(items, selectedId), []);

  useEffect(() => {
    const payload = JSON.stringify({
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
    });
    const js = `window.postMessage(${JSON.stringify(payload)}, '*'); true;`;
    webRef.current?.injectJavaScript(js);
  }, [items, selectedId]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === 'SELECT_PIN' && typeof data.id === 'string') {
        onSelect(data.id);
      }
    } catch {
      // Ignore malformed messages
    }
  };

  return (
    <View style={styles.container}>
      <WebViewComponent
        ref={webRef}
        source={{ html: initialHtml }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        onMessage={handleMessage}
        style={styles.webview}
      />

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
  webview: {
    flex: 1,
    backgroundColor: colors.primaryLight,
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
