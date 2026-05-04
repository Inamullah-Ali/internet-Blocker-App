import React from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';

export default function OnboardingScreen({ navigation }: any) {
  const { palette } = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}> 
      <View style={styles.center}>
        <Text style={[styles.title, { color: palette.text }]}>Welcome to NetGuard</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Premium internet blocker with real-time controls and analytics.</Text>
        <TouchableOpacity style={styles.btn} onPress={() => navigation.replace('MainTabs')}>
          <Text style={styles.btnText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { textAlign: 'center', marginTop: 12 },
  btn: { marginTop: 24, backgroundColor: '#7C5CFF', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '700' },
});
