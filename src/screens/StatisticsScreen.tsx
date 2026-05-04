import React from 'react';
import { SafeAreaView, View, StyleSheet, Text } from 'react-native';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import { MotiView, useAnimationState } from 'moti';
import { useAppTheme } from '../context/ThemeContext';
import { useInstalledApps } from '../context/InstalledAppsContext';

export default function StatisticsScreen() {
  const {visibleApps} = useInstalledApps();
  const blockedAppsCount = visibleApps.length;
  const { palette } = useAppTheme();
  const anim = useAnimationState({
    from: { opacity: 0, translateY: 12 },
    to: { opacity: 1, translateY: 0 },
  });

  React.useEffect(() => {
    anim.transitionTo('to');
  }, [anim]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="Statistics" />
      <MotiView state={anim} style={styles.content}>
        <View style={styles.row}>
          <StatsCard label="Blocked" value={blockedAppsCount} color="#FF6B6B" />
          <StatsCard label="Data Saved" value={'0kbs'} color="#7C5CFF" />
        </View>
        <View style={[styles.chartPlaceholder, { backgroundColor: palette.surface }]}>
          <Text style={{ color: palette.mutedText }}>Coming soon!</Text>
        </View>
      </MotiView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
