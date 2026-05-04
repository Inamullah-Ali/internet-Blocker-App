import React from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

export default function FloatingAction() {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Ionicons name="flash" size={20} color="#fff" />
        <Text style={styles.fabText}>Quick Block</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', right: 16, bottom: 24 },
  fab: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 999, backgroundColor: '#7C5CFF', elevation: 8, shadowColor: '#7C5CFF' },
  fabText: { color: '#fff', fontWeight: '700', marginLeft: 8 },
});
