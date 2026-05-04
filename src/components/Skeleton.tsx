import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function Skeleton({ style }: { style?: any }) {
  return <View style={[styles.base, style]} />;
}

const styles = StyleSheet.create({
  base: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, height: 16 },
});
