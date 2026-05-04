import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Switch } from 'react-native-paper';

export type AppCardData = {
  id: string;
  name: string;
  icon?: string;
  usage?: string;
  network?: string;
  subtitle?: string;
  packageName?: string;
  blocked?: boolean;
  systemApp?: boolean;
};

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function AppCard({
  app,
  large,
  showToggle = true,
  enabled,
  onToggle,
}: {
  app: AppCardData;
  large?: boolean;
  showToggle?: boolean;
  enabled?: boolean;
  onToggle?: (value: boolean) => void;
}) {
  const [internalEnabled, setInternalEnabled] = React.useState(app.blocked === undefined ? true : !app.blocked);
  const isEnabled = typeof enabled === 'boolean' ? enabled : internalEnabled;
  const subtitle = app.subtitle ?? [app.usage, app.network].filter(Boolean).join(' • ');

  const handleToggle = (value: boolean) => {
    if (onToggle) {
      onToggle(value);
      return;
    }

    setInternalEnabled(value);
  };

  return (
    <TouchableOpacity activeOpacity={0.9} style={[styles.card, large && styles.cardLarge]}>
      <View style={styles.left}>
        {app.icon ? (
          <Image source={{ uri: app.icon }} style={styles.icon} />
        ) : (
          <View style={styles.fallbackIcon}>
            <Text style={styles.fallbackIconText}>{getInitials(app.name)}</Text>
          </View>
        )}
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.name}>{app.name}</Text>
          {!!subtitle && <Text style={styles.usage}>{subtitle}</Text>}
        </View>
      </View>
      {showToggle ? (
        <View style={styles.right}>
          <Switch value={isEnabled} onValueChange={handleToggle} color="#7C5CFF" />
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  cardLarge: { padding: 18 },
  left: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#111' },
  fallbackIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 92, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIconText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  name: { color: '#fff', fontSize: 16, fontWeight: '700' },
  usage: { color: '#9aa0b4', fontSize: 12, marginTop: 4 },
  right: { alignItems: 'center' },
});
