import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabs } from './main-tabs';
import { AccessDeniedScreen } from '../screens/access-denied/access-denied-screen';
import { PlaceholderScreen } from '../screens/placeholder/placeholder-screen';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

/**
 * Post-login native-stack.
 * MainTabs is the initial (index 0) screen so the tab bar is always the base.
 * All other screens push over the tab bar.
 */
export function AppStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Search">
        {() => <PlaceholderScreen title="Search" />}
      </Stack.Screen>
      <Stack.Screen name="Notifications">
        {() => <PlaceholderScreen title="Notifications" />}
      </Stack.Screen>
      <Stack.Screen name="AwardDetail">
        {() => <PlaceholderScreen title="Award Detail" />}
      </Stack.Screen>
      <Stack.Screen name="AwardsOverview">
        {() => <PlaceholderScreen title="Awards Overview" />}
      </Stack.Screen>
      <Stack.Screen name="KudosOverview">
        {() => <PlaceholderScreen title="Kudos Overview" />}
      </Stack.Screen>
      <Stack.Screen name="KudosDetail">
        {() => <PlaceholderScreen title="Kudos Detail" />}
      </Stack.Screen>
      <Stack.Screen name="WriteKudo">
        {() => <PlaceholderScreen title="Write a Kudo" />}
      </Stack.Screen>
      <Stack.Screen name="KudosFeed">
        {() => <PlaceholderScreen title="Kudos Feed" />}
      </Stack.Screen>
      <Stack.Screen name="AccessDenied" component={AccessDeniedScreen} />
    </Stack.Navigator>
  );
}
