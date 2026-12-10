import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { cssInterop } from 'nativewind';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { triggerLightHaptic } from '@/utils/haptics';

const AnimatedPress = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPress, { className: 'style' });

interface AnimatedPressableProps extends PressableProps {
  children: React.ReactNode;
  scaleTo?: number;
  haptic?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function AnimatedPressable({
  children,
  scaleTo = 0.96,
  haptic = false,
  onPressIn,
  onPressOut,
  onPress,
  className,
  style,
  ...rest
}: AnimatedPressableProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPress
      {...rest}
      className={className}
      style={[animatedStyle, style]}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, { damping: 16, stiffness: 320, mass: 0.6 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { damping: 14, stiffness: 260, mass: 0.6 });
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) triggerLightHaptic();
        onPress?.(e);
      }}
    >
      {children}
    </AnimatedPress>
  );
}
