import { Tabs } from "expo-router/tabs";

import { colors } from "@/constants/theme";
import { GlassTabBar } from "@/components/layout/glass-tab-bar";

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "الديوان" }} />
      <Tabs.Screen name="spaces" options={{ title: "المساحات" }} />
      <Tabs.Screen name="heatmaps" options={{ title: "الخرائط" }} />
      <Tabs.Screen name="profile" options={{ title: "الملف" }} />
    </Tabs>
  );
}
