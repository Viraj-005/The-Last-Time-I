import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
  Linking,
  Alert,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { DataService } from '../services/dataService';
import { supabase } from '../lib/supabase';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─────────────────────────────────────────────────────────
// CUSTOM CONFIRMATION MODAL
// ─────────────────────────────────────────────────────────
const ConfirmationModal = ({ visible, title, message, onConfirm, onCancel, type = 'default' }: any) => {
  const { colors, typography, shape, isDark } = useAppTheme();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <View style={[styles.modalIcon, { backgroundColor: type === 'danger' ? colors.statusRedBg : colors.accentSurface }]}>
            <Feather 
              name={type === 'danger' ? 'trash-2' : 'log-out'} 
              size={24} 
              color={type === 'danger' ? colors.statusRed : colors.accent} 
            />
          </View>
          <Text style={[styles.modalTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>{title}</Text>
          <Text style={[styles.modalMsg, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>{message}</Text>
          
          <View style={styles.modalActions}>
            <Pressable 
              onPress={onCancel}
              style={[styles.modalBtn, { borderColor: colors.border, borderWidth: 1, borderRadius: shape.radius.sm }]}
            >
              <Text style={[styles.modalBtnText, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>Cancel</Text>
            </Pressable>
            <Pressable 
              onPress={onConfirm}
              style={[styles.modalBtn, { backgroundColor: type === 'danger' ? colors.statusRed : colors.accent, borderRadius: shape.radius.sm }]}
            >
              <Text style={[styles.modalBtnText, { color: isDark ? '#0C0C0A' : '#FFFFFF', fontWeight: '700', fontFamily: typography.fonts.body }]}>
                Confirm
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const SettingsScreen = () => {
  const { colors, typography, isDark, mode, setMode, shape, dateFormat, setDateFormat, sortMode, setSortMode } = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [reminders, setReminders] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [cardsCount, setCardsCount] = useState(0);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  
  // Modals
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<any>({});

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      const cards = await DataService.getCards();
      setCardsCount(cards.length);
      const savedReminders = await AsyncStorage.getItem('reminders_enabled');
      if (savedReminders !== null) setReminders(savedReminders === 'true');
    };
    fetchUser();
  }, []);

  const toggleRow = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedRow(expandedRow === id ? null : id);
  };

  const handleExportCSV = async () => {
    try {
      const cards = await DataService.getCards();
      let csv = 'Card Name,Category,Status,Days Since,Interval\n';
      cards.forEach(c => {
        csv += `${c.name},${c.category},${c.status},${c.daysSince},${c.meanInterval}\n`;
      });
      const fileUri = FileSystem.cacheDirectory + 'rhythm_export.csv';
      // Fixed: Using writeAsStringAsync properly for Expo 54
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: 'utf8' });
      await Sharing.shareAsync(fileUri);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const clearAllData = async () => {
    setConfirmVisible(false);
    const cards = await DataService.getCards();
    for (const c of cards) await DataService.deleteCard(c.id);
    setCardsCount(0);
  };

  const signOut = async () => {
    setConfirmVisible(false);
    await supabase.auth.signOut();
  };

  const Row = ({ id, icon, label, sublabel, children, onPress, isLast, right }: any) => {
    const isExpanded = expandedRow === id;
    return (
      <View style={[styles.rowContainer, { borderBottomColor: colors.border, borderBottomWidth: isLast ? 0 : 1 }]}>
        <Pressable 
          onPress={children ? () => toggleRow(id) : onPress}
          style={styles.row}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.bgSurface2 }]}>
            <Feather name={icon} size={15} color={colors.textSecondary} />
          </View>
          <View style={styles.rowLabel}>
            <Text style={[styles.rowLabelText, { color: colors.textPrimary, fontFamily: typography.fonts.body }]}>{label}</Text>
            {sublabel && <Text style={[styles.rowSublabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>{sublabel}</Text>}
          </View>
          <View style={styles.rowRight}>
            {right ?? <Feather name={isExpanded ? "chevron-down" : "chevron-right"} size={16} color={colors.textMuted} />}
          </View>
        </Pressable>
        {isExpanded && <View style={styles.expandedArea}>{children}</View>}
      </View>
    );
  };

  const OptionPill = ({ label, active, onPress }: any) => (
    <Pressable 
      onPress={onPress}
      style={[styles.pill, { backgroundColor: active ? colors.accent : colors.bgSurface2, borderColor: active ? colors.accent : colors.border }]}
    >
      <Text style={[styles.pillText, { color: active ? (isDark ? '#0C0C0A' : '#FFF') : colors.textSecondary, fontFamily: typography.fonts.body }]}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>Settings</Text>
        </View>

        {/* Profile */}
        <View style={[styles.profileCard, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.accentSurface, borderColor: colors.accent }]}>
            <Text style={[styles.avatarText, { color: colors.accent, fontFamily: typography.fonts.display }]}>
              {user?.email?.substring(0,2).toUpperCase() || '--'}
            </Text>
          </View>
          <View>
            <Text style={[styles.profileName, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>{user?.email || 'Loading...'}</Text>
            <Text style={[styles.profileStats, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>{cardsCount} items tracked</Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>PREFERENCES</Text>
        <View style={[styles.sectionBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <Row 
            id="appearance"
            icon="moon" 
            label="Appearance" 
            sublabel={mode.charAt(0).toUpperCase() + mode.slice(1)}
          >
            <View style={styles.pillRow}>
              {['system', 'light', 'dark'].map((m: any) => (
                <OptionPill key={m} label={m.toUpperCase()} active={mode === m} onPress={() => setMode(m)} />
              ))}
            </View>
          </Row>
          <Row 
            id="date" 
            icon="calendar" 
            label="Date Format" 
            sublabel={dateFormat}
          >
             <View style={styles.pillRow}>
                {(['MMM D', 'D/M/Y', 'M/D/Y'] as any[]).map((fmt) => (
                  <OptionPill 
                    key={fmt} 
                    label={fmt} 
                    active={dateFormat === fmt} 
                    onPress={() => setDateFormat(fmt)} 
                  />
                ))}
             </View>
          </Row>
          <Row 
            id="reminders" 
            icon="bell" 
            label="Smart Reminders" 
            right={
              <Switch 
                value={reminders} 
                onValueChange={(v) => { setReminders(v); AsyncStorage.setItem('reminders_enabled', v ? 'true' : 'false'); }}
                trackColor={{ false: colors.border, true: colors.accent }}
              />
            }
          />
          <Row 
            id="sort" 
            icon="list" 
            label="Default Sort" 
            sublabel={sortMode}
            isLast
          >
             <View style={styles.pillRow}>
                {(['Most Overdue', 'Alphabetical', 'Recently Added'] as any[]).map((m) => (
                  <OptionPill 
                    key={m} 
                    label={m} 
                    active={sortMode === m} 
                    onPress={() => setSortMode(m)} 
                  />
                ))}
             </View>
          </Row>
        </View>

        {/* Data & Account */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>DATA & ACCOUNT</Text>
        <View style={[styles.sectionBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <Row icon="download" label="Export history (CSV)" onPress={handleExportCSV} />
          <Row 
            icon="trash-2" 
            label="Clear all history" 
            onPress={() => {
              setConfirmConfig({ title: 'Clear History', message: 'Delete all your rhythm logs forever?', onConfirm: clearAllData, type: 'danger' });
              setConfirmVisible(true);
            }} 
          />
          <Row 
            icon="log-out" 
            label="Sign Out" 
            onPress={() => {
              setConfirmConfig({ title: 'Sign Out', message: 'Are you sure you want to log out?', onConfirm: signOut });
              setConfirmVisible(true);
            }} 
            isLast 
          />
        </View>

        {/* About */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>ABOUT</Text>
        <View style={[styles.sectionBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <Row icon="shield" label="Privacy Policy" onPress={() => Linking.openURL('https://example.com/privacy')} />
          <Row icon="message-square" label="Send Feedback" onPress={() => Linking.openURL('mailto:support@example.com')} isLast />
        </View>
      </ScrollView>

      <ConfirmationModal 
        visible={confirmVisible} 
        onCancel={() => setConfirmVisible(false)} 
        {...confirmConfig} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, marginBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  profileCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, padding: 20, borderRadius: 20, borderWidth: 1, marginBottom: 32, gap: 16 },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800' },
  profileName: { fontSize: 17, fontWeight: '700' },
  profileStats: { fontSize: 11, marginTop: 2 },
  sectionTitle: { fontSize: 10, letterSpacing: 1.5, marginLeft: 24, marginBottom: 8 },
  sectionBox: { marginHorizontal: 20, borderRadius: 20, borderWidth: 1, overflow: 'hidden', marginBottom: 28 },
  rowContainer: { paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12 },
  rowIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  rowLabel: { flex: 1 },
  rowLabelText: { fontSize: 15, fontWeight: '500' },
  rowSublabel: { fontSize: 10, marginTop: 1 },
  rowRight: {},
  expandedArea: { paddingBottom: 16, paddingLeft: 44, paddingRight: 10 },
  pillRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  pillText: { fontSize: 11, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  modalContent: { width: '100%', borderRadius: 24, borderWidth: 1, padding: 24, alignItems: 'center' },
  modalIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8 },
  modalMsg: { fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  modalActions: { flexDirection: 'row', gap: 12, width: '100%' },
  modalBtn: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center' },
  modalBtnText: { fontSize: 14 },
});
