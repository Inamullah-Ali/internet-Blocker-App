import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

export default function Header({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <Image source={{ uri: 'https://i.pravatar.cc/100' }} style={styles.avatar} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.right}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="search-outline" size={20} color="#cfd6e3" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={20} color="#cfd6e3" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  left: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 12, marginRight: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  right: { flexDirection: 'row' },
  iconBtn: { marginLeft: 12, padding: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.02)' },
});
