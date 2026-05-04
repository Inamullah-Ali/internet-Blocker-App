import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MotiText } from 'moti';

export default function StatsCard({ label, value, color }: { label: string; value: any; color: string }) {
  return (
    <View style={[styles.card, { backgroundColor: 'rgba(255,255,255,0.02)' }]}>
      <View style={[styles.indicator, { backgroundColor: color }]} />
      <View>
        <MotiText from={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.value}>{value}</MotiText>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, marginHorizontal: 6, padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  indicator: { width: 8, height: 40, borderRadius: 8, marginRight: 12 },
  value: { color: '#fff', fontSize: 18, fontWeight: '800' },
  label: { color: '#9aa0b4', fontSize: 12 },
});
