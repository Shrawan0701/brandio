import React, { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
  createNavigationContainerRef
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Notifications from "expo-notifications";
import { Grid, Inbox, Layers, LayoutDashboard, Sparkles } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { LoadingBlock } from "../components/UIPrimitives";
import ArchitecturalCanvas from "../components/ArchitecturalCanvas";
import { routeFromNotificationData } from "../lib/pushNotifications";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";

import DashboardScreen from "../screens/DashboardScreen";
import DealsScreen from "../screens/DealsScreen";
import MoneyScreen from "../screens/MoneyScreen";
import InboundScreen from "../screens/InboundScreen";
import WorkspaceHubScreen from "../screens/WorkspaceHubScreen";

import DealWorkspaceScreen from "../screens/DealWorkspaceScreen";
import BrandsScreen from "../screens/BrandsScreen";
import DeliverablesScreen from "../screens/DeliverablesScreen";
import ContractsScreen from "../screens/ContractsScreen";
import PortfolioScreen from "../screens/PortfolioScreen";
import MediaKitScreen from "../screens/MediaKitScreen";
import RateIntelligenceScreen from "../screens/RateIntelligenceScreen";
import RoiScreen from "../screens/RoiScreen";
import DealAnalyzerScreen from "../screens/DealAnalyzerScreen";
import AnalyticsScreen from "../screens/AnalyticsScreen";
import IntelligenceScreen from "../screens/IntelligenceScreen";
import NotificationsScreen from "../screens/NotificationsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import BillingScreen from "../screens/BillingScreen";
import PaymentHistoryScreen from "../screens/PaymentHistoryScreen";
import SupportScreen from "../screens/SupportScreen";
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import TermsScreen from "../screens/TermsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

export const navigationRef = createNavigationContainerRef<any>();

function BrandTabBar({ state, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const META: Record<string, { label: string; Icon: any }> = {
    DashboardTab: { label: "Overview", Icon: LayoutDashboard },
    DealsTab: { label: "Deals", Icon: Layers },
    MediaKitTab: { label: "Media Kit", Icon: Sparkles },
    InboundTab: { label: "Inbox", Icon: Inbox },
    StudioTab: { label: "Studio", Icon: Grid }
  };

  return (
    <View style={[styles.tabWrap, { bottom: Math.max(insets.bottom, 10) }]} pointerEvents="box-none">
      <View style={[styles.tabBar, { backgroundColor: colors.tabBarBg }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = META[route.name];
          if (!meta) return null;
          const Icon = meta.Icon;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
              }}
              style={[styles.tabItem, focused && { backgroundColor: colors.highlight }]}
              hitSlop={4}
            >
              <Icon size={20} color={focused ? colors.highlightText : colors.pillBarSub} />
              {focused ? (
                <Text style={[styles.tabLabel, { color: colors.highlightText }]}>{meta.label}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BrandTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="DashboardTab" component={DashboardScreen} />
      <Tab.Screen name="DealsTab" component={DealsScreen} />
      <Tab.Screen name="MediaKitTab" component={MediaKitScreen} />
      <Tab.Screen name="InboundTab" component={InboundScreen} />
      <Tab.Screen name="StudioTab" component={WorkspaceHubScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { user, loading } = useAuth();
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      if (!user || !navigationRef.isReady()) return;
      const data = response.notification.request.content.data;
      const target = routeFromNotificationData(data);
      navigationRef.navigate(target.screen, target.params);
    });

    return () => {
      responseListener.current?.remove();
    };
  }, [user]);

  const navTheme = isDark
    ? {
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        background: colors.bg,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.accent
      }
    }
    : {
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: colors.bg,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.accent
      }
    };

  if (loading) {
    return (
      <ArchitecturalCanvas>
        <View style={{ flex: 1 }}>
          <LoadingBlock label="Initializing Brandio Studio..." />
        </View>
      </ArchitecturalCanvas>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      {!user ? (
        <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Deals" component={DealsScreen} />
          <Stack.Screen name="Money" component={MoneyScreen} />
          <Stack.Screen name="Inbound" component={InboundScreen} />
          <Stack.Screen name="DealWorkspace" component={DealWorkspaceScreen} />
          <Stack.Screen name="Brands" component={BrandsScreen} />
          <Stack.Screen name="Deliverables" component={DeliverablesScreen} />
          <Stack.Screen name="Contracts" component={ContractsScreen} />
          <Stack.Screen name="Portfolio" component={PortfolioScreen} />
          <Stack.Screen name="MediaKit" component={MediaKitScreen} />
          <Stack.Screen name="RateIntelligence" component={RateIntelligenceScreen} />
          <Stack.Screen name="Roi" component={RoiScreen} />
          <Stack.Screen name="DealAnalyzer" component={DealAnalyzerScreen} />
          <Stack.Screen name="Analytics" component={AnalyticsScreen} />
          <Stack.Screen name="Intelligence" component={IntelligenceScreen} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Billing" component={BillingScreen} />
          <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
          <Stack.Screen name="Support" component={SupportScreen} />
          <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
          <Stack.Screen name="Terms" component={TermsScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabWrap: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center"
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 62,
    paddingHorizontal: 8,
    borderRadius: 31,
    width: "100%",
    shadowColor: "#17130D",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 14
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 23,
    minWidth: 46
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: -0.2
  }
});
