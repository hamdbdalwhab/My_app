import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";

export function AmbientBackdrop() {
  return (
    <View
      pointerEvents="none"
      className="absolute inset-0 overflow-hidden bg-background"
    >
      <LinearGradient
        colors={["rgba(16, 185, 129, 0.20)", "rgba(16, 185, 129, 0)"]}
        start={{ x: 0.7, y: 0.2 }}
        end={{ x: 0.2, y: 1 }}
        style={{
          position: "absolute",
          top: -170,
          right: -130,
          width: 390,
          height: 390,
          borderRadius: 195,
        }}
      />
      <LinearGradient
        colors={["rgba(59, 130, 246, 0.15)", "rgba(59, 130, 246, 0)"]}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 0.9, y: 1 }}
        style={{
          position: "absolute",
          top: 250,
          left: -160,
          width: 340,
          height: 340,
          borderRadius: 170,
        }}
      />
      <LinearGradient
        colors={["rgba(139, 92, 246, 0.10)", "rgba(139, 92, 246, 0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: "absolute",
          bottom: -80,
          right: -90,
          width: 330,
          height: 330,
          borderRadius: 165,
        }}
      />
    </View>
  );
}
