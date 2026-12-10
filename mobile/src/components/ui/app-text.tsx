import { Text, type TextProps } from "react-native";

import { colors } from "@/constants/theme";

export type TextVariant =
  | "display"
  | "title"
  | "subtitle"
  | "heading"
  | "body"
  | "bodyMedium"
  | "bodySemiBold"
  | "caption"
  | "micro";

const VARIANT_CLASSES: Record<TextVariant, string> = {
  display: "font-heading text-[64px] leading-[72px] text-ink",
  title: "font-heading text-[30px] leading-[38px] text-ink",
  subtitle: "font-headingMedium text-xl leading-7 text-ink",
  heading: "font-heading text-lg leading-7 text-ink",
  body: "font-body text-[15px] leading-6 text-ink",
  bodyMedium: "font-bodyMedium text-[15px] leading-6 text-ink",
  bodySemiBold: "font-bodySemiBold text-[15px] leading-6 text-ink",
  caption: "font-body text-xs leading-5 text-muted",
  micro: "font-body text-[10px] leading-4 text-muted",
};

type AppTextProps = TextProps & {
  variant?: TextVariant;
  className?: string;
  color?: string;
};

export function AppText({
  variant = "body",
  className = "",
  color,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      className={`${VARIANT_CLASSES[variant]} text-right ${className}`}
      style={[{ writingDirection: "rtl", color: color ?? colors.text }, style]}
    />
  );
}
