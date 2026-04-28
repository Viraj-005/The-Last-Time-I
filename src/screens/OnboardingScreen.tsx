import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Dimensions,
  Animated,
  TextInput,
  Switch,
  Easing,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const Slide0 = ({ active }: { active: boolean }) => {
  const { colors, typography } = useAppTheme();
  const counterAnim = useRef(new Animated.Value(30)).current;
  const [counterValue, setCounterValue] = useState(30);

  useEffect(() => {
    if (active) {
      counterAnim.setValue(30);
      Animated.timing(counterAnim, {
        toValue: 98,
        duration: 2500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [active]);

  useEffect(() => {
    const listener = counterAnim.addListener(({ value }) => {
      setCounterValue(Math.floor(value));
    });
    return () => counterAnim.removeListener(listener);
  }, [counterAnim]);

  return (
    <View style={styles.slide}>
      <View style={styles.slideTop}>
        <View style={[styles.iconContainer, { backgroundColor: colors.bgSurface2, borderColor: colors.border }]}>
          <Feather name="clock" size={24} color={colors.accent} />
        </View>
        <Text
          style={[
            styles.slideHeroNumber,
            { color: counterValue > 90 ? colors.statusRed : colors.textPrimary, fontFamily: typography.fonts.mono },
          ]}
        >
          {counterValue}
        </Text>
        <Text style={[styles.slideSubLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
          DAYS SINCE LAST ENTRY
        </Text>
      </View>
      <View style={styles.slideBottom}>
        <Text style={[styles.slideTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
          Memory is a{"\n"}fickle thing.
        </Text>
        <Text style={[styles.slideBody, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
          We often believe the last time we cleaned the house or visited a friend was just a week ago. Usually, it's been much longer.
        </Text>
      </View>
    </View>
  );
};

const Slide1 = ({ active }: { active: boolean }) => {
  const { colors, typography, isDark } = useAppTheme();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1000);
    return () => clearInterval(interval);
  }, [active]);

  return (
    <View style={styles.slide}>
      <View style={[styles.slideTop, { justifyContent: 'center' }]}>
        <View style={[styles.demoCard, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <View style={styles.demoCardHeader}>
            <View style={[styles.demoDot, { backgroundColor: step >= 2 ? colors.statusGreen : colors.statusYellow }]} />
            <Text style={[styles.demoLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
              {step >= 2 ? 'LOGGED' : 'WAITING'}
            </Text>
          </View>
          
          <Text style={[styles.demoVal, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
            {step >= 2 ? 'Today' : '42d ago'}
          </Text>
          <Text style={[styles.demoTitle, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
            Changed Filter
          </Text>
          
          <View style={[styles.demoBtn, { backgroundColor: colors.accent, marginTop: 16 }]}>
            <Text style={[styles.demoBtnText, { color: isDark ? '#0C0C0A' : '#FFFFFF', fontFamily: typography.fonts.body }]}>
              {step >= 2 ? 'Done' : 'Log Now'}
            </Text>
            {step === 1 && <View style={[styles.tapRipple, { borderColor: colors.accent }]} />}
          </View>
        </View>
      </View>
      <View style={styles.slideBottom}>
        <Text style={[styles.slideTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
          Capture the{"\n"}moment, simply.
        </Text>
        <Text style={[styles.slideBody, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
          No complex calendars or rigid schedules. Just a simple tap when you finish a task. We handle the math and reveal your natural rhythm.
        </Text>
      </View>
    </View>
  );
};

const Slide2 = ({ onComplete }: { onComplete: () => void }) => {
  const { colors, typography, shape, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  const chips = ['Oil Change', 'AC Filter', 'Dentist', 'Haircut', 'Gym', 'Medication', 'Backup'];

  return (
    <View style={styles.slide}>
      <View style={{ flex: 1, paddingTop: 80, paddingHorizontal: 32 }}>
        <Text style={[styles.slideTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display, marginBottom: 8 }]}>
          Begin your journey.
        </Text>
        <Text style={[styles.slideBody, { color: colors.textSecondary, fontFamily: typography.fonts.body, marginBottom: 32 }]}>
          What's the first thing you want to keep in mind?
        </Text>
        
        <View style={styles.chipGrid}>
          {chips.map((chip, idx) => {
            const isSelected = selectedChip === chip;
            return (
              <Pressable
                key={idx}
                onPress={() => {
                  setSelectedChip(chip);
                  setInputValue(chip);
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.accentSurface : colors.bgSurface2,
                    borderColor: isSelected ? colors.accent : colors.border,
                  }
                ]}
              >
                <Text style={{ 
                  color: isSelected ? colors.textPrimary : colors.textSecondary, 
                  fontFamily: typography.fonts.body, 
                  fontSize: 13, 
                  fontWeight: isSelected ? '600' : '400' 
                }}>
                  {chip}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          style={[styles.input, { color: colors.textPrimary, borderBottomColor: colors.border, fontFamily: typography.fonts.body }]}
          placeholder="Or define your own..."
          placeholderTextColor={colors.textMuted}
          value={inputValue}
          onChangeText={setInputValue}
        />
      </View>
      
      <View style={{ padding: 32, paddingBottom: insets.bottom + 32 }}>
        <Pressable
          onPress={onComplete}
          style={[styles.startBtn, { backgroundColor: colors.accent, borderRadius: shape.radius.md }]}
        >
          <Text style={{ color: isDark ? '#0C0C0A' : '#FFFFFF', fontFamily: typography.fonts.display, fontSize: 16, fontWeight: '700' }}>
            Enter the App
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export const OnboardingScreen = ({ navigation }: any) => {
  const { colors, typography } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = (event: any) => {
    const slide = Math.round(event.nativeEvent.contentOffset.x / width);
    if (slide !== currentSlide) setCurrentSlide(slide);
  };

  const advance = () => {
    if (currentSlide < 2) {
      scrollRef.current?.scrollTo({ x: width * (currentSlide + 1), animated: true });
    }
  };

  const complete = () => {
    navigation.replace('Auth');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <Pressable onPress={complete} style={[styles.skipBtn, { top: insets.top + 20 }]}>
        <Text style={[styles.skipText, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>SKIP</Text>
      </Pressable>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
      >
        <Slide0 active={currentSlide === 0} />
        <Slide1 active={currentSlide === 1} />
        <Slide2 onComplete={complete} />
      </ScrollView>

      {currentSlide < 2 && (
        <View style={[styles.footer, { bottom: insets.bottom + 40 }]}>
          <View style={styles.dots}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: currentSlide === i ? colors.accent : colors.border,
                    width: currentSlide === i ? 20 : 6,
                    height: 4,
                    borderRadius: 2,
                  }
                ]}
              />
            ))}
          </View>
          <Pressable onPress={advance} style={[styles.nextBtn, { backgroundColor: colors.bgSurface1, borderColor: colors.border, borderWidth: 1 }]}>
            <Text style={{ color: colors.textPrimary, fontWeight: '600', fontFamily: typography.fonts.body }}>
              CONTINUE
            </Text>
            <Feather name="arrow-right" size={16} color={colors.accent} style={{ marginLeft: 8 }} />
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipBtn: {
    position: 'absolute',
    right: 32,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    fontSize: 10,
    letterSpacing: 2,
  },
  slide: {
    width,
    flex: 1,
  },
  slideTop: {
    flex: 0.45,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  slideBottom: {
    flex: 0.55,
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  slideHeroNumber: {
    fontSize: 80,
    fontWeight: '800',
    letterSpacing: -2,
  },
  slideSubLabel: {
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 4,
  },
  slideTitle: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  slideBody: {
    fontSize: 15,
    lineHeight: 24,
    opacity: 0.8,
  },
  footer: {
    position: 'absolute',
    left: 40,
    right: 40,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 24,
    height: 10,
    gap: 6,
  },
  dot: {
    // animated via width
  },
  nextBtn: {
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoCard: {
    padding: 24,
    borderWidth: 1,
    borderRadius: 20,
    width: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  demoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  demoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  demoLabel: {
    fontSize: 9,
    letterSpacing: 1,
  },
  demoVal: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  demoTitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  demoBtn: {
    height: 36,
    borderRadius: 18,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tapRipple: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    opacity: 0.5,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: {
    fontSize: 18,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginTop: 8,
  },
  startBtn: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
