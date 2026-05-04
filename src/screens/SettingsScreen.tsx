import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Header from '../components/Header';
import { Switch } from 'react-native-paper';

export default function SettingsScreen() {
  const [enabled, setEnabled] = React.useState(true);
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Settings" />
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>Enable quick block</Text>
          <Switch value={enabled} onValueChange={setEnabled} />
        </View>
        <Text style={styles.small}>Theme, subscription, and advanced options go here.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070b' },
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  label: { color: '#fff', fontSize: 16 },
  small: { color: '#9aa0b4', marginTop: 12 },
});
