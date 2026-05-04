import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';

export default function Skeleton({ style }: { style?: any }) {
  const { palette } = useAppTheme();

  return <View style={[styles.base, { backgroundColor: palette.card }, style]} />;
}

const styles = StyleSheet.create({
  base: { borderRadius: 10, height: 16 },
});
