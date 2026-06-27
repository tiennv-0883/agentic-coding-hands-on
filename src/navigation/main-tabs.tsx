import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/home/home-screen';
import { SunKudosScreen } from '../screens/kudos/sun-kudos-screen';
import { AwardDetailScreen } from '../screens/awards';
import { PlaceholderScreen } from '../screens/placeholder/placeholder-screen';
import type { MainTabsParamList } from './types';

const Tab = createBottomTabNavigator<MainTabsParamList>();

// Node 6885:9056: nav bar height 72, width 375
// Node I6885:9056;75:2007: background rgba(255,234,158,0.15), borderRadius 20 20 0 0, padding 0 24
// Active tab label color rgba(255,234,158,1), inactive white
// Label fontSize 12, fontWeight 400, lineHeight 16
const ACTIVE_COLOR = '#FFEA9E';
// Node I6885:9056;75:2014/2017/2020: inactive label is full white (not dimmed)
const INACTIVE_COLOR = '#FFFFFF';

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
        // Node 6885:9056 / 75:2007: height 72, padding 0 24, NO dark base —
        // a translucent rgba(255,234,158,0.15) "frosted glass" over the content.
        // Absolute so the scroll content sits behind it (visible through the tint).
        // (RN has no backdrop blur natively; the design's blur(20px) is approximated
        // by the translucent tint — add @react-native-community/blur for true blur.)
        tabBarStyle: {
          height: 72,
          // Opaque (NOT see-through). Equivalent of the design's 15% gold tint
          // over the dark page (#00101A) = #26312E. In-flow (not absolute) so
          // content never bleeds through.
          backgroundColor: '#26312E',
          borderTopWidth: 0,
          // Rounded top corners (per request) — reveals the darker page behind.
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          paddingHorizontal: 24,
          elevation: 0,
        },
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        // Label: fontSize 12, fontWeight 400, lineHeight 16 — from node I6885:9056;75:2011
        tabBarLabelStyle: {
          fontFamily: 'Montserrat',
          fontSize: 12,
          fontWeight: '400',
          lineHeight: 16,
          marginBottom: 8,
        },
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
        }}
        component={AwardDetailScreen}
      />
      <Tab.Screen
        name="Kudos"
        component={SunKudosScreen}
        options={{
          tabBarLabel: 'Kudos',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Kudos" focused={focused} />
          ),
        }}
      />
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
