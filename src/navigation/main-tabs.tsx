import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/home/home-screen';
import { PlaceholderScreen } from '../screens/placeholder/placeholder-screen';
import type { MainTabsParamList } from './types';

const Tab = createBottomTabNavigator<MainTabsParamList>();

const ACTIVE_COLOR = '#FFEA9E';
const INACTIVE_COLOR = 'rgba(255, 234, 158, 0.4)';
const BAR_BACKGROUND = '#00101A';

// Bundled PNG tab icons (24x24 per design spec)
const TAB_ICONS = {
  Home: require('../assets/home/mm_media_home.png'),
  Awards: require('../assets/home/mm_media_award.png'),
  Kudos: require('../assets/home/mm_media_kudos.png'),
  Profile: require('../assets/home/mm_media_account.png'),
} as const;

interface TabIconProps {
  name: keyof typeof TAB_ICONS;
  focused: boolean;
}

/**
 * PNG tab icon with gold active / reduced-opacity inactive tint.
 * TC_FUN_016: Awards/Kudos/Profile tabs navigate
 * TC_FUN_017: SAA 2025 (Home) tab shows active state
 * TC_FUN_018: nav tab icons with correct active/inactive tint
 */
function TabIcon({ name, focused }: TabIconProps): React.JSX.Element {
  return (
    <Image
      source={TAB_ICONS[name]}
      style={[
        styles.tabIcon,
        { tintColor: focused ? ACTIVE_COLOR : INACTIVE_COLOR },
      ]}
      resizeMode="contain"
    />
  );
}

export function MainTabs(): React.JSX.Element {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BAR_BACKGROUND,
          borderTopColor: 'rgba(255,234,158,0.12)',
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarLabelStyle: { fontSize: 11, marginBottom: 2 },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'SAA 2025',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Home" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Awards"
        options={{
          tabBarLabel: 'Awards',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Awards" focused={focused} />
          ),
        }}>
        {() => <PlaceholderScreen title="Awards" />}
      </Tab.Screen>
      <Tab.Screen
        name="Kudos"
        options={{
          tabBarLabel: 'Kudos',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Kudos" focused={focused} />
          ),
        }}>
        {() => <PlaceholderScreen title="Kudos" />}
      </Tab.Screen>
      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Profile" focused={focused} />
          ),
        }}>
        {() => <PlaceholderScreen title="Profile" />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    width: 24,
    height: 24,
  },
});
