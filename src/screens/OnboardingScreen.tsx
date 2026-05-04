import React from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function OnboardingScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.title}>Welcome to NetGuard</Text>
        <Text style={styles.subtitle}>Premium internet blocker with real-time controls and analytics.</Text>
        <TouchableOpacity style={styles.btn} onPress={() => navigation.replace('MainTabs')}>
          <Text style={styles.btnText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070b' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#9aa0b4', textAlign: 'center', marginTop: 12 },
  btn: { marginTop: 24, backgroundColor: '#7C5CFF', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '700' },
});
