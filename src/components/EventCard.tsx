import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { EventCard as EventCardType } from '../data/mockCards';
import { useAppTheme } from '../theme';

interface EventCardProps {
  card: EventCardType;
  onLogNow: () => void;
  onPress: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ card, onLogNow, onPress }) => {
  const { colors, typography, shape, shadows, animation, isDark } = useAppTheme();
  const [isLogged, setIsLogged] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const logBtnScale = useRef(new Animated.Value(1)).current;

  const getLastLoggedText = () => {
    if (!card.logs || card.logs.length === 0) return 'No entries yet';
    const date = new Date(card.logs[0].timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      tension: animation.springConfig.tension,
      friction: animation.springConfig.friction,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: animation.springConfig.tension,
      friction: animation.springConfig.friction,
    }).start();
  };

  const handleLogBtnIn = () => {
    Animated.spring(logBtnScale, { toValue: 0.93, useNativeDriver: true, tension: 200, friction: 10 }).start();
  };

  const handleLogBtnOut = () => {
    Animated.spring(logBtnScale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 10 }).start();
  };

  const handleLogNow = () => {
    setIsLogged(true);
    setTimeout(() => {
      setIsLogged(false);
      onLogNow();
    }, 1100);
  };

  // Status
  let statusColor = colors.statusGreen;
  let counterColor = colors.textPrimary;
  if (card.status === 'yellow') { statusColor = colors.statusYellow; counterColor = colors.statusYellow; }
  if (card.status === 'red')    { statusColor = colors.statusRed;    counterColor = colors.statusRed;    }

  // Progress calculation
  const progress = card.meanInterval
    ? Math.min(card.daysSince / card.meanInterval, 1)
    : 0;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], width: '47%', marginBottom: 14 }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.bgSurface1,
            borderColor: colors.border,
            borderRadius: shape.radius.md,
            ...(!isDark && shadows.card),
          },
        ]}
        android_ripple={{ color: colors.accentSurface }}
      >
        {/* Status strip — ultra-thin left rail */}
        <View
          style={[
            styles.statusRail,
            { backgroundColor: statusColor, borderTopLeftRadius: shape.radius.md, borderBottomLeftRadius: shape.radius.md },
          ]}
        />

        <View style={styles.body}>

          {/* Icon row */}
          <View style={styles.topRow}>
            <Text style={styles.emoji}>{card.icon}</Text>
            {/* Status dot — small, minimal */}
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          </View>

          {/* Days counter */}
          <View style={styles.counterRow}>
            <Text style={[styles.counterNum, { color: counterColor, fontFamily: typography.fonts.mono }]}>
              {card.daysSince}
            </Text>
            <Text style={[styles.counterLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
              {' d'}
            </Text>
          </View>

          {/* Name + last logged */}
          <Text
            style={[styles.cardName, { color: colors.textPrimary, fontFamily: typography.fonts.body }]}
            numberOfLines={1}
          >
            {card.name}
          </Text>
          <Text style={[styles.lastLogged, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
            {getLastLoggedText()}
          </Text>

          {/* Progress track */}
          <View style={[styles.track, { backgroundColor: colors.bgSurface2 }]}>
            <View
              style={[
                styles.trackFill,
                {
                  width: `${Math.round(progress * 100)}%` as any,
                  backgroundColor: statusColor,
                  opacity: 0.75,
                },
              ]}
            />
          </View>

          {/* Log button */}
          <Animated.View style={{ transform: [{ scale: logBtnScale }] }}>
            <Pressable
              onPressIn={handleLogBtnIn}
              onPressOut={handleLogBtnOut}
              onPress={handleLogNow}
              style={[
                styles.logBtn,
                {
                  backgroundColor: isLogged ? colors.statusGreen : colors.accent,
                  borderRadius: shape.radius.sm,
                },
              ]}
            >
              {isLogged ? (
                <Feather name="check" size={14} color={isDark ? '#0C0C0A' : '#FFFFFF'} />
              ) : (
                <Text style={[styles.logBtnText, { fontFamily: typography.fonts.body }]}>
                  Log
                </Text>
              )}
            </Pressable>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  statusRail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 2.5,
    zIndex: 1,
  },
  body: {
    padding: 14,
    paddingLeft: 17,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  emoji: {
    fontSize: 30,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 2,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 2,
  },
  counterNum: {
    fontSize: 34,
    fontWeight: '500',
    letterSpacing: -0.5,
  },
  counterLabel: {
    fontSize: 12,
    marginBottom: 1,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.1,
    marginBottom: 1,
  },
  lastLogged: {
    fontSize: 10.5,
    marginBottom: 10,
  },
  track: {
    height: 2,
    borderRadius: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 1,
  },
  logBtn: {
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logBtnText: {
    color: '#0C0C0A',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
