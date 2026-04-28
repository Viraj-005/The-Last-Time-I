import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAppTheme } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const { width } = Dimensions.get('window');

export const SplashScreen = ({ navigation }: any) => {
  const { colors, typography, isDark } = useAppTheme();

  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnimLogo = useRef(new Animated.Value(0)).current;
  const fadeAnimText = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const fadeOutScreen = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      // Draw ring
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      // Fade in logo
      Animated.timing(fadeAnimLogo, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
      // Scale up slightly
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      // Fade in text
      Animated.timing(fadeAnimText, {
        toValue: 1,
        duration: 600,
        delay: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto navigate
    setTimeout(() => {
      Animated.timing(fadeOutScreen, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        navigation.replace('Onboarding');
      });
    }, 2800);
  }, []);

  const circleRadius = 48;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [circleCircumference, 0],
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor: colors.bgPrimary, opacity: fadeOutScreen }]}>
      <Animated.View style={[styles.centerBox, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.ringContainer}>
          <Svg width="120" height="120" viewBox="0 0 120 120" style={styles.svg}>
            {/* Subtle background track */}
            <Circle
              cx="60"
              cy="60"
              r={circleRadius}
              stroke={colors.border}
              strokeWidth="1"
              fill="none"
              opacity={0.3}
            />
            <AnimatedCircle
              cx="60"
              cy="60"
              r={circleRadius}
              stroke={colors.accent}
              strokeWidth="2"
              fill="none"
              strokeDasharray={circleCircumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </Svg>
          <Animated.Text
            style={[
              styles.monogram,
              { color: colors.accent, fontFamily: typography.fonts.display, opacity: fadeAnimLogo },
            ]}
          >
            L
          </Animated.Text>
        </View>

        <Animated.View style={{ opacity: fadeAnimText, alignItems: 'center' }}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary, fontFamily: typography.fonts.display },
            ]}
          >
            THE LAST TIME I
          </Text>
          
          <View style={[styles.divider, { backgroundColor: colors.accent }]} />
          
          <Text
            style={[
              styles.subtitle,
              { color: colors.textMuted, fontFamily: typography.fonts.mono },
            ]}
          >
            A RHYTHM TRACKER
          </Text>
        </Animated.View>
      </Animated.View>
      
      <Animated.Text style={[styles.footer, { color: colors.textMuted, fontFamily: typography.fonts.mono, opacity: fadeAnimText }]}>
        EST. 2026
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerBox: {
    alignItems: 'center',
  },
  ringContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  svg: {
    position: 'absolute',
  },
  monogram: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -2,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 8,
  },
  divider: {
    width: 24,
    height: 1.5,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 10,
    letterSpacing: 3,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    fontSize: 10,
    letterSpacing: 2,
  }
});
