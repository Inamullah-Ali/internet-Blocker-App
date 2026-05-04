import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Header from '../components/Header';
import { useAppTheme } from '../context/ThemeContext';

export default function SettingsScreen() {
  const {preference, palette, setPreference } = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="Settings" />
      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.label, { color: palette.text }]}>Theme</Text>
            <Text style={[styles.small, { color: palette.mutedText }]}>Choose System, Light, or Dark!</Text>
          </View>
        </View>
        <View style={[styles.options, { backgroundColor: palette.surface, borderColor: palette.border }]}> 
          <TouchableOpacity
            style={[styles.option, preference === 'system' && styles.optionActive]}
            onPress={() => void setPreference('system')}
          >
            <Text style={[styles.optionText, { color: preference === 'system' ? '#ffffff' : palette.text }]}>System</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, preference === 'light' && styles.optionActive]}
            onPress={() => void setPreference('light')}
          >
            <Text style={[styles.optionText, { color: preference === 'light' ? '#ffffff' : palette.text }]}>Light</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, preference === 'dark' && styles.optionActive]}
            onPress={() => void setPreference('dark')}
          >
            <Text style={[styles.optionText, { color: preference === 'dark' ? '#ffffff' : palette.text }]}>Dark</Text>
          </TouchableOpacity>
        </View>
        <View style={{justifyContent:'center', alignItems:'center',}}>
          <Text style={[styles.small, { color: palette.mutedText }]}>Subscription and advanced feature's coming soon!</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowText: { flex: 1, paddingRight: 16 },
  options: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 14,
    padding: 6,
    flexDirection: 'row',
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  optionActive: {
    backgroundColor: '#7C5CFF',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  label: { fontSize: 16, fontWeight: '700' },
  small: { marginTop: 6, fontSize: 12},
});
