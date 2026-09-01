import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Switch } from 'react-native-paper';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppTheme } from '../context/ThemeContext';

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

function getIconUri(icon?: string) {
  if (!icon) {
    return undefined;
  }

  const trimmed = icon.trim();

  if (!trimmed) {
    return undefined;
  }

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }

  return `data:image/png;base64,${trimmed}`;
}

export default function AppCard({
  app,
  large,
  showToggle = true,
  enabled,
  onToggle,
  toggleDisabled = false,
  showRemoveButton = false,
  onRemove,
}: {
  app: AppCardData;
  large?: boolean;
  showToggle?: boolean;
  enabled?: boolean;
  onToggle?: (value: boolean) => void;
  toggleDisabled?: boolean;
  showRemoveButton?: boolean;
  onRemove?: () => void;
}) {
  const { palette } = useAppTheme();
  const [internalEnabled, setInternalEnabled] = React.useState(app.blocked === undefined ? true : !app.blocked);
  const isEnabled = typeof enabled === 'boolean' ? enabled : internalEnabled;
  const subtitle = app.subtitle ?? [app.usage, app.network].filter(Boolean).join(' • ');
  const iconUri = getIconUri(app.icon);

  const handleToggle = (value: boolean) => {
    if (onToggle) {
      onToggle(value);
      return;
    }

    setInternalEnabled(value);
  };

  return (
    <TouchableOpacity activeOpacity={0.9} style={[styles.card, large && styles.cardLarge, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.left}>
        {iconUri ? (
          <Image source={{ uri: iconUri }} style={styles.icon} />
        ) : (
          <View style={[styles.fallbackIcon, { backgroundColor: 'rgba(124, 92, 255, 0.18)' }]}>
            <Text style={[styles.fallbackIconText, { color: palette.text }]}>{getInitials(app.name)}</Text>
          </View>
        )}
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.name, { color: palette.text }]}>{app.name}</Text>
          {!!subtitle && <Text style={[styles.usage, { color: palette.mutedText }]}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.right}>
        {showToggle ? <Switch value={isEnabled} onValueChange={handleToggle} color="#7C5CFF" disabled={toggleDisabled} /> : null}
        {showRemoveButton ? (
          <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }} style={styles.removeButton}>
            <Ionicons name="close-circle" size={20} color="#FF6B6B" />
          </TouchableOpacity>
        ) : null}
        {app.systemApp ? <Text style={[styles.systemLabel, { color: palette.mutedText }]}>System</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIconText: { fontSize: 18, fontWeight: '700' },
  name: { fontSize: 16, fontWeight: '700' },
  usage: { fontSize: 12, marginTop: 4 },
  right: { alignItems: 'center', gap: 6, flexDirection: 'row' },
  removeButton: { alignItems: 'center', justifyContent: 'center' },
  systemLabel: { fontSize: 11, fontWeight: '700' },
});
