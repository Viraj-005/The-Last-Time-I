import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { DataService } from '../services/dataService';
import { ActivityIndicator, Alert } from 'react-native';

export const AddCardScreen = ({ navigation }: any) => {
  const { colors, typography, shape, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<'library' | 'custom'>('library');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [taskName, setTaskName] = useState('');
  const [taskEmoji, setTaskEmoji] = useState('🚗');
  const [taskCategory, setTaskCategory] = useState('vehicle');
  const [logToday, setLogToday] = useState(true);
  const [note, setNote] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const categories = [
    { label: 'All', icon: 'grid' },
    { label: 'Vehicle', icon: 'truck' },
    { label: 'Home', icon: 'home' },
    { label: 'Health', icon: 'activity' },
    { label: 'Pet', icon: 'heart' },
    { label: 'Wellness', icon: 'sun' },
    { label: 'Tech', icon: 'cpu' },
  ];

  const suggestions = [
    { name: 'Oil Change', icon: '🚗', category: 'vehicle' },
    { name: 'AC Filter', icon: '❄️', category: 'home' },
    { name: 'Toothbrush', icon: '🪥', category: 'health' },
    { name: 'Vet Visit', icon: '🐕', category: 'pet' },
    { name: 'Medication', icon: '💊', category: 'wellness' },
    { name: 'Car Battery', icon: '🔋', category: 'vehicle' },
    { name: 'Mattress Flip', icon: '🛏', category: 'home' },
    { name: 'Fridge Clean', icon: '🧊', category: 'home' },
    { name: 'Backup', icon: '💻', category: 'tech' },
    { name: 'Smoke Alarm', icon: '🔥', category: 'home' },
    { name: 'Plant Water', icon: '🌿', category: 'home' },
    { name: 'Cat Flea', icon: '🐈', category: 'pet' },
  ];

  const handleSuggestionTap = (sug: typeof suggestions[0]) => {
    setTaskEmoji(sug.icon);
    setTaskName(sug.name);
    setTaskCategory(sug.category);
    setActiveTab('custom');
  };

  const handleCreate = async () => {
    if (taskName.trim().length < 2) return;
    
    setLoading(true);
    try {
      const card = await DataService.createCard(taskName, taskEmoji, taskCategory);
      
      if (logToday) {
        await DataService.addLog(card.id, note || 'Initial log');
      }
      
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <Feather name="x" size={20} color={colors.textSecondary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
            New Tracked Item
          </Text>
          <View style={styles.headerBtn} />
        </View>

        <View style={styles.tabContainer}>
          <View style={[styles.tabBackground, { backgroundColor: colors.bgSurface2 }]}>
            <Pressable
              onPress={() => setActiveTab('library')}
              style={[
                styles.tab,
                activeTab === 'library' && { backgroundColor: colors.bgSurface1, borderColor: colors.border, borderWidth: 1 }
              ]}
            >
              <Text style={[
                styles.tabLabel, 
                { color: activeTab === 'library' ? colors.textPrimary : colors.textMuted, fontFamily: typography.fonts.body }
              ]}>
                Library
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('custom')}
              style={[
                styles.tab,
                activeTab === 'custom' && { backgroundColor: colors.bgSurface1, borderColor: colors.border, borderWidth: 1 }
              ]}
            >
              <Text style={[
                styles.tabLabel, 
                { color: activeTab === 'custom' ? colors.textPrimary : colors.textMuted, fontFamily: typography.fonts.body }
              ]}>
                Custom
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        >
          {activeTab === 'library' ? (
            <View>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 20, gap: 8 }}
              >
                {categories.map((cat) => (
                  <Pressable
                    key={cat.label}
                    onPress={() => setSelectedCategory(cat.label)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: selectedCategory === cat.label ? colors.accentSurface : colors.bgSurface2,
                        borderColor: selectedCategory === cat.label ? colors.accent : colors.border,
                      }
                    ]}
                  >
                    <Feather 
                      name={cat.icon as any} 
                      size={13} 
                      color={selectedCategory === cat.label ? colors.accent : colors.textSecondary} 
                      style={{ marginRight: 6 }}
                    />
                    <Text style={{ 
                      color: selectedCategory === cat.label ? colors.textPrimary : colors.textSecondary, 
                      fontSize: 13,
                      fontFamily: typography.fonts.body
                    }}>
                      {cat.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.grid}>
                {suggestions.map((sug, idx) => (
                  <Pressable
                    key={idx}
                    style={[styles.suggestionCard, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}
                    onPress={() => handleSuggestionTap(sug)}
                  >
                    <Text style={styles.suggestionEmoji}>{sug.icon}</Text>
                    <Text style={[styles.suggestionName, { color: colors.textPrimary, fontFamily: typography.fonts.body }]} numberOfLines={1}>
                      {sug.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.iconSelection}>
                <Pressable
                  style={[styles.emojiCircle, { backgroundColor: colors.bgSurface2, borderColor: colors.border }]}
                  onPress={() => setShowEmojiPicker(!showEmojiPicker)}
                >
                  <Text style={{ fontSize: 32 }}>{taskEmoji}</Text>
                  <View style={[styles.editIconBadge, { backgroundColor: colors.accent }]}>
                    <Feather name="edit-2" size={10} color={isDark ? '#0C0C0A' : '#FFFFFF'} />
                  </View>
                </Pressable>
              </View>

              {showEmojiPicker && (
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  style={styles.emojiPicker}
                  contentContainerStyle={{ gap: 16, paddingHorizontal: 4 }}
                >
                  {['🚗', '❄️', '🪥', '🐕', '💊', '🔋', '🧊', '💻', '🔥', '🌿', '🐈', '🚿', '🪴', '🛠', '🧼'].map((emoji, idx) => (
                    <Pressable
                      key={idx}
                      onPress={() => { setTaskEmoji(emoji); setShowEmojiPicker(false); }}
                    >
                      <Text style={{ fontSize: 28 }}>{emoji}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>TASK NAME</Text>
                <TextInput
                  style={[styles.textInput, { color: colors.textPrimary, borderBottomColor: colors.border, fontFamily: typography.fonts.body }]}
                  placeholder="e.g. Changed Mattress"
                  placeholderTextColor={colors.textMuted}
                  value={taskName}
                  onChangeText={setTaskName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>CATEGORY</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
                >
                  {categories.slice(1).map((cat) => (
                    <Pressable
                      key={cat.label}
                      onPress={() => setTaskCategory(cat.label.toLowerCase())}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: taskCategory === cat.label.toLowerCase() ? colors.accentSurface : colors.bgSurface2,
                          borderColor: taskCategory === cat.label.toLowerCase() ? colors.accent : colors.border,
                        }
                      ]}
                    >
                      <Text style={{ 
                        color: taskCategory === cat.label.toLowerCase() ? colors.textPrimary : colors.textSecondary, 
                        fontSize: 13,
                        fontFamily: typography.fonts.body
                      }}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={[styles.optionRow, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionTitle, { color: colors.textPrimary, fontFamily: typography.fonts.body }]}>Log first entry today</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>Start tracking from right now</Text>
                </View>
                <Switch
                  value={logToday}
                  onValueChange={setLogToday}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  thumbColor={isDark ? '#F2F0E8' : '#FFFFFF'}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>INITIAL NOTE</Text>
                <TextInput
                  style={[styles.noteInput, { color: colors.textPrimary, backgroundColor: colors.bgSurface2, borderRadius: shape.radius.sm, fontFamily: typography.fonts.body }]}
                  placeholder="Optional details..."
                  placeholderTextColor={colors.textMuted}
                  value={note}
                  onChangeText={setNote}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <Pressable
            style={[
              styles.primaryBtn, 
              { 
                backgroundColor: colors.accent, 
                borderRadius: shape.radius.md,
                opacity: (taskName.trim().length >= 2 || activeTab === 'library') && !loading ? 1 : 0.5 
              }
            ]}
            onPress={handleCreate}
            disabled={loading || (taskName.trim().length < 2 && activeTab === 'custom')}
          >
            {loading ? (
              <ActivityIndicator color={isDark ? '#0C0C0A' : '#FFFFFF'} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: isDark ? '#0C0C0A' : '#FFFFFF', fontFamily: typography.fonts.display }]}>
                Create Entry
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  tabContainer: {
    paddingHorizontal: 20,
    marginVertical: 16,
  },
  tabBackground: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  suggestionCard: {
    width: '30.33%',
    aspectRatio: 0.9,
    margin: '1.5%',
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  suggestionEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  suggestionName: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  form: {
    paddingHorizontal: 24,
  },
  iconSelection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  emojiCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiPicker: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  textInput: {
    fontSize: 20,
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  optionDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  noteInput: {
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  primaryBtn: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
