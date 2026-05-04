import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppTheme } from '../context/ThemeContext';

export default function Header({ title }: { title: string }) {
  const { palette } = useAppTheme();

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <Image source={require('../images/appguard.png')} style={[styles.avatar, { borderColor: palette.border }]} />
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      </View>
      <View style={styles.right}>
        {/* <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="search-outline" size={20} color="#cfd6e3" />
        </TouchableOpacity> */}
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: palette.surface }]}>
          <Ionicons name="settings-outline" size={20} color={palette.mutedText} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  left: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 12, marginRight: 12, borderWidth: 1 },
  title: { fontSize: 18, fontWeight: '700' },
  right: { flexDirection: 'row' },
  iconBtn: { marginLeft: 12, padding: 8, borderRadius: 10 },
});
