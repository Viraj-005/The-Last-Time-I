import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  Animated,
  Easing,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAppTheme } from '../theme';
import { LogEntry } from '../data/mockCards';

interface LogNowModalProps {
  visible: boolean;
  card: { name: string; icon: string; meanInterval: number | null; daysSince: number };
  onConfirm: (entry: LogEntry) => void;
  onDismiss: () => void;
}

type ModalState = 'form' | 'photo' | 'success';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const LogNowModal: React.FC<LogNowModalProps> = ({
  visible,
  card,
  onConfirm,
  onDismiss,
}) => {
  const { colors, typography, shape, animation, isDark } = useAppTheme();
  
  const [modalState, setModalState] = useState<ModalState>('form');
  const [note, setNote] = useState('');
  const [locationName, setLocationName] = useState('Detecting location...');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const slideAnim = useRef(new Animated.Value(500)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  
  const circleProgress = useRef(new Animated.Value(0)).current;
  const pathProgress = useRef(new Animated.Value(0)).current;
  const counterAnim = useRef(new Animated.Value(card.daysSince)).current;
  const [currentCounter, setCurrentCounter] = useState(card.daysSince);

  useEffect(() => {
    if (visible) {
      setModalState('form');
      setNote('');
      setPhotoUri(null);
      fetchLocation();
      
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: animation.bottomSheetDuration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  useEffect(() => {
    const listener = counterAnim.addListener(({ value }) => {
      setCurrentCounter(Math.floor(value));
    });
    return () => counterAnim.removeListener(listener);
  }, [counterAnim]);

  const fetchLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationName('Location disabled');
        return;
      }
      
      const location = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      if (geocode.length > 0) {
        const place = geocode[0];
        setLocationName(`${place.city || place.region}, ${place.isoCountryCode}`);
      }
    } catch (e) {
      setLocationName('Location unavailable');
    }
  };

  const handlePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleConfirm = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalState('success');
      fadeAnim.setValue(1);
      
      Animated.sequence([
        Animated.timing(circleProgress, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(pathProgress, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(counterAnim, {
          toValue: 0,
          duration: 700,
          useNativeDriver: false,
        })
      ]).start(() => {
        setTimeout(() => {
          Animated.timing(slideAnim, {
            toValue: 500,
            duration: 300,
            useNativeDriver: true,
          }).start(() => {
            onConfirm({
              id: Date.now().toString(),
              timestamp: new Date().toISOString(),
              location: locationName.includes('Location') ? undefined : locationName,
              note: note || undefined,
              photoUri: photoUri || undefined,
            });
            onDismiss();
          });
        }, 1500);
      });
    });
  };

  const closeBottomSheet = () => {
    Animated.timing(slideAnim, {
      toValue: 500,
      duration: 300,
      useNativeDriver: true,
    }).start(onDismiss);
  };

  const circleLength = 52 * Math.PI;
  const strokeDashoffsetCircle = circleProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circleLength, 0],
  });

  const pathLength = 50;
  const strokeDashoffsetPath = pathProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [pathLength, 0],
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropPressable} onPress={closeBottomSheet} />
        
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: colors.bgSurface1,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            {modalState === 'form' && (
              <View>
                <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
                
                <View style={styles.headerRow}>
                  <View style={styles.headerInfo}>
                    <Text style={[styles.headerLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>LOGGING ENTRY</Text>
                    <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
                      {card.icon} {card.name}
                    </Text>
                  </View>
                  <Pressable onPress={closeBottomSheet} style={[styles.closeBtn, { backgroundColor: colors.bgSurface2 }]}>
                    <Feather name="x" size={16} color={colors.textSecondary} />
                  </Pressable>
                </View>
                
                <View style={[styles.metaBox, { backgroundColor: colors.bgSurface2, borderColor: colors.border }]}>
                  <View style={styles.metaRow}>
                    <Feather name="clock" size={14} color={colors.accent} />
                    <Text style={[styles.metaText, { color: colors.textSecondary, fontFamily: typography.fonts.mono }]}>
                      {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Feather name="map-pin" size={14} color={colors.accent} />
                    <Text style={[styles.metaText, { color: colors.textSecondary, fontFamily: typography.fonts.body }]} numberOfLines={1}>
                      {locationName}
                    </Text>
                  </View>
                </View>

                <TextInput
                  style={[styles.input, { color: colors.textPrimary, borderBottomColor: colors.border, fontFamily: typography.fonts.body }]}
                  placeholder="Notes (optional)..."
                  placeholderTextColor={colors.textMuted}
                  value={note}
                  onChangeText={setNote}
                  multiline
                />

                <View style={styles.actionRow}>
                  <Pressable
                    style={[styles.actionBtn, { backgroundColor: colors.bgSurface2, borderColor: colors.border }]}
                    onPress={handlePhoto}
                  >
                    {photoUri ? (
                      <Image source={{ uri: photoUri }} style={styles.thumbnail} />
                    ) : (
                      <>
                        <Feather name="camera" size={18} color={colors.accent} />
                        <Text style={[styles.actionBtnText, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>Photo</Text>
                      </>
                    )}
                  </Pressable>
                  
                  {photoUri && (
                    <Pressable 
                      style={styles.removePhotoBtn}
                      onPress={() => setPhotoUri(null)}
                    >
                      <Feather name="trash-2" size={16} color={colors.statusRed} />
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={handleConfirm}
                  style={[styles.confirmBtn, { backgroundColor: colors.accent, borderRadius: shape.radius.md }]}
                >
                  <Text style={[styles.confirmBtnText, { color: isDark ? '#0C0C0A' : '#FFFFFF', fontFamily: typography.fonts.display }]}>
                    Confirm Entry
                  </Text>
                </Pressable>
              </View>
            )}

            {modalState === 'success' && (
              <View style={styles.successContainer}>
                <View style={styles.checkmarkWrapper}>
                  <Svg width="64" height="64" viewBox="0 0 52 52">
                    <AnimatedCircle
                      cx="26"
                      cy="26"
                      r="25"
                      stroke={colors.accent}
                      strokeWidth="2.5"
                      fill="none"
                      strokeDasharray={circleLength}
                      strokeDashoffset={strokeDashoffsetCircle}
                    />
                    <AnimatedPath
                      d="M14 27 L22 35 L38 17"
                      stroke={colors.accent}
                      strokeWidth="2.5"
                      fill="none"
                      strokeDasharray={pathLength}
                      strokeDashoffset={strokeDashoffsetPath}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>

                <View style={styles.successStats}>
                  <Text style={[styles.successNumber, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
                    {currentCounter}
                  </Text>
                  <Text style={[styles.successLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
                    DAYS SINCE LAST
                  </Text>
                </View>

                <Text style={[styles.successTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
                  Entry Logged
                </Text>
                <Text style={[styles.successSub, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
                  Your rhythm has been updated.
                </Text>
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  backdropPressable: {
    flex: 1,
  },
  sheetContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  dragHandle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 24,
    opacity: 0.5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerInfo: {
    flex: 1,
  },
  headerLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaBox: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    marginBottom: 24,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    fontSize: 13,
  },
  input: {
    fontSize: 16,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 24,
    minHeight: 48,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    minHeight: 48,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '500',
  },
  thumbnail: {
    width: 32,
    height: 32,
    borderRadius: 6,
  },
  removePhotoBtn: {
    padding: 8,
  },
  confirmBtn: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  checkmarkWrapper: {
    marginBottom: 32,
  },
  successStats: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successNumber: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: -1,
  },
  successLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  successSub: {
    fontSize: 14,
    textAlign: 'center',
  },
});
