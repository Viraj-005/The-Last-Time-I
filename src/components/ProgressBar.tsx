import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing, Text } from 'react-native';
import { useAppTheme } from '../theme';

interface ProgressBarProps {
  daysSince: number;
  meanInterval: number | null;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ daysSince, meanInterval }) => {
  const { colors, animation, typography } = useAppTheme();
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (meanInterval) {
      // Calculate progress (0 to 1)
      const targetProgress = Math.min(daysSince / meanInterval, 1);
      
      Animated.timing(progressAnim, {
        toValue: targetProgress,
        duration: animation.statusBarDuration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // width animation doesn't support native driver
      }).start();
    }
  }, [daysSince, meanInterval, animation.statusBarDuration]);

  if (!meanInterval) {
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.learningBar,
            {
              borderColor: colors.border,
            },
          ]}
        />
        <Text
          style={[
            styles.learningText,
            { color: colors.textMuted, fontFamily: typography.fonts.mono },
          ]}
        >
          Learning...
        </Text>
      </View>
    );
  }

  // Calculate colors
  const progressPercent = daysSince / meanInterval;
  let fillColor = colors.statusGreen;
  if (progressPercent >= 0.7) fillColor = colors.statusYellow;
  if (progressPercent > 1) fillColor = colors.statusRed;

  const widthInterpolation = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: widthInterpolation,
              backgroundColor: fillColor,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 14,
    justifyContent: 'center',
    marginVertical: 4,
  },
  track: {
    height: 3,
    borderRadius: 99,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
  learningBar: {
    height: 3,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 99,
    width: '100%',
    position: 'absolute',
  },
  learningText: {
    fontSize: 10,
    marginTop: 8,
  },
});
