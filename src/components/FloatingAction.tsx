import React from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useAppTheme } from '../context/ThemeContext';

export default function FloatingAction({
  label = 'Quick Block',
  iconName = 'flash',
  onPress,
}: {
  label?: string;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
}) {
  const navigation = useNavigation();
  const { palette } = useAppTheme();

  function handlePress() {
    if (onPress) {
      onPress();
      return;
    }

    navigation.navigate('Apps' as never);
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <TouchableOpacity style={[styles.fab, { backgroundColor: '#7C5CFF', shadowColor: '#7C5CFF' }]} activeOpacity={0.85} onPress={handlePress}>
        <Ionicons name={iconName} size={20} color={palette.text} />
        <Text style={[styles.fabText, { color: palette.text }]}>{label}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', right: 10, bottom: 24 },
  fab: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 999, elevation: 8 },
  fabText: { fontWeight: '700', marginLeft: 8 },
});
