import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import AppsScreen from '../screens/AppsScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppTheme } from '../context/ThemeContext';

type TabParamList = {
  Home: undefined;
  Apps: undefined;
  Stats: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<keyof TabParamList, IoniconName> = {
  Home: 'home-outline',
  Apps: 'apps-outline',
  Stats: 'bar-chart-outline',
  Settings: 'settings-outline',
};

function Tabs() {
  const { mode, palette } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#7C5CFF',
        tabBarInactiveTintColor: palette.mutedText,
        tabBarStyle: {
          backgroundColor: palette.elevated,
          borderTopWidth: 1,
          borderTopColor: palette.border,
          position: 'absolute',
          elevation: 12,
          shadowColor: mode === 'dark' ? '#000000' : '#172033',
          shadowOpacity: mode === 'dark' ? 0.35 : 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
          height: 64,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color }) => {
          const iconName = tabIcons[route.name as keyof TabParamList];
          return <Ionicons name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Apps" component={AppsScreen} />
      <Tab.Screen name="Stats" component={StatisticsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MainTabs" component={Tabs} />
    </Stack.Navigator>
  );
}
