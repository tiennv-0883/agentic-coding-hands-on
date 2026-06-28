import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp, RouteProp } from '@react-navigation/native';

/** Auth stack — only Login. */
export type AuthStackParamList = {
  Login: undefined;
};

/** Bottom-tab param list. */
export type MainTabsParamList = {
  Home: undefined;
  Awards: undefined;
  Kudos: undefined;
  Profile: undefined;
};

/** App stack: MainTabs + all stack-only screens pushed over tabs. */
export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabsParamList>;
  Search: undefined;
  Notifications: undefined;
  SecretBox: undefined;
  CommunityRules: undefined;
  CommunityStandards: undefined;
  Account: undefined;
  AwardDetail: { awardId: string };
  AwardsOverview: undefined;
  KudosOverview: undefined;
  KudosDetail: { kudosId: string };
  WriteKudo: { recipientId?: string; recipientName?: string } | undefined;
  KudosFeed: undefined;
  KudosProfile: { sunnerId: string };
  AccessDenied: undefined;
};

/** Typed navigation prop for screens inside the app stack. */
export type AppStackNavigationProp<
  RouteName extends keyof AppStackParamList = keyof AppStackParamList,
> = NativeStackNavigationProp<AppStackParamList, RouteName>;

/** Typed navigation prop for screens inside the bottom tabs that also need to push to the app stack. */
export type TabScreenNavigationProp<
  TabRoute extends keyof MainTabsParamList = keyof MainTabsParamList,
> = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabsParamList, TabRoute>,
  NativeStackNavigationProp<AppStackParamList>
>;

/** Typed route prop for app stack screens. */
export type AppStackRouteProp<
  RouteName extends keyof AppStackParamList,
> = RouteProp<AppStackParamList, RouteName>;
