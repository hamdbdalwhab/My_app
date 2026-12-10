import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { layout } from "@/constants/theme";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";

type ScreenProps = {
  children: ReactNode;
  header?: ReactNode;
  withTabBar?: boolean;
  scrollable?: boolean;
};

export function Screen({
  children,
  header,
  withTabBar = true,
  scrollable = true,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const contentStyle = {
    paddingTop: insets.top + 12,
    paddingBottom: insets.bottom + (withTabBar ? layout.tabBarClearance : 36),
    paddingHorizontal: layout.screenPadding,
  };

  if (!scrollable) {
    return (
      <View className="flex-1 bg-background">
        <AmbientBackdrop />
        <View style={contentStyle}>
          {header}
          {children}
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <AmbientBackdrop />
      <ScrollView
        contentContainerStyle={contentStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
      >
        {header}
        {children}
      </ScrollView>
    </View>
  );
}
