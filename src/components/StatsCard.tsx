import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MotiText } from 'moti';
import { useAppTheme } from '../context/ThemeContext';

export default function StatsCard({ label, value, color }: { label: string; value: any; color: string }) {
  const { palette } = useAppTheme();

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={[styles.indicator, { backgroundColor: color }]} />
      <View>
        <MotiText from={{ opacity: 0 }} animate={{ opacity: 1 }} style={[styles.value, { color: palette.text }]}>
          {value}
        </MotiText>
        <Text style={[styles.label, { color: palette.mutedText }]}>{label}</Text>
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
