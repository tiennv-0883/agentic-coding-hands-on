import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabs } from './main-tabs';
import { AccessDeniedScreen } from '../screens/access-denied/access-denied-screen';
import { PlaceholderScreen } from '../screens/placeholder/placeholder-screen';
import { WriteKudoScreen } from '../screens/kudos/write-kudo/write-kudo-screen';
import { SearchScreen } from '../screens/kudos/search';
import { AwardDetailScreen } from '../screens/awards';
import { OtherProfileScreen } from '../screens/profile';
import { SecretBoxScreen } from '../screens/secret-box';
import { CommunityRulesScreen } from '../screens/community-rules';
import { NotificationsScreen } from '../screens/notifications';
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
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="SecretBox" component={SecretBoxScreen} />
      <Stack.Screen name="CommunityRules" component={CommunityRulesScreen} />
      <Stack.Screen name="AwardDetail" component={AwardDetailScreen} />
      <Stack.Screen name="AwardsOverview">
        {() => <PlaceholderScreen title="Awards Overview" />}
      </Stack.Screen>
      <Stack.Screen name="KudosOverview">
        {() => <PlaceholderScreen title="Kudos Overview" />}
      </Stack.Screen>
      <Stack.Screen name="KudosDetail">
        {() => <PlaceholderScreen title="Kudos Detail" />}
      </Stack.Screen>
      <Stack.Screen name="WriteKudo" component={WriteKudoScreen} />
      <Stack.Screen name="KudosFeed">
        {() => <PlaceholderScreen title="Kudos Feed" />}
      </Stack.Screen>
      <Stack.Screen name="KudosProfile" component={OtherProfileScreen} />
      <Stack.Screen name="AccessDenied" component={AccessDeniedScreen} />
    </Stack.Navigator>
  );
}
