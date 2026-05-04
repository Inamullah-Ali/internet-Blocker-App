import React from 'react';
import { SafeAreaView, View, StyleSheet, Text } from 'react-native';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import { MotiView, useAnimationState } from 'moti';

export default function StatisticsScreen() {
  const anim = useAnimationState({
    from: { opacity: 0, translateY: 12 },
    to: { opacity: 1, translateY: 0 },
  });

  React.useEffect(() => {
    anim.transitionTo('to');
  }, [anim]);

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Statistics" />
      <MotiView state={anim} style={styles.content}>
        <View style={styles.row}>
          <StatsCard label="Blocked" value={12} color="#FF6B6B" />
          <StatsCard label="Data Saved" value={'320MB'} color="#7C5CFF" />
        </View>
        <View style={styles.chartPlaceholder}>
          <Text style={{ color: '#9aa0b4' }}>Beautiful charts go here (Chart.js / Victory)</Text>
        </View>
      </MotiView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070b' },
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  chartPlaceholder: {
    marginTop: 16,
    height: 220,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
