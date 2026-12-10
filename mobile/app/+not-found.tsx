import { Link } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { colors } from "@/constants/theme";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { AppText } from "@/components/ui/app-text";

export default function NotFoundScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <AmbientBackdrop />
      <AppText variant="micro" color={colors.emeraldLight}>
        خارج الخريطة
      </AppText>
      <AppText
        variant="display"
        color={colors.emeraldLight}
        style={{ marginTop: 10, fontSize: 72, lineHeight: 84 }}
      >
        404
      </AppText>
      <AppText variant="title" className="mt-2 text-center">
        هذه الصفحة ليست جزءًا من رحلتك
      </AppText>
      <AppText variant="caption" className="mt-2 text-center leading-6">
        ربما تغيّر المسار، أو أن المساحة لم تُبنَ بعد. عُد إلى الديوان وواصل من حيث
        توقفت.
      </AppText>

      <Link href="/" asChild>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="العودة إلى الديوان"
          className="mt-6 flex-row items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.68 : 1 })}
        >
          <ArrowRight size={17} color={colors.emeraldLight} />
          <AppText variant="bodySemiBold" color={colors.emeraldLight}>
            العودة إلى الديوان
          </AppText>
        </Pressable>
      </Link>
    </View>
  );
}
