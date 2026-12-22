import type { ComponentType } from "react";
import type { SvgProps } from "react-native-svg";

interface IconProps extends SvgProps {
  size?: number;
}

type IconComponent = ComponentType<IconProps>;

export type { IconComponent, IconProps };
