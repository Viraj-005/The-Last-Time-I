import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { DataService } from '../services/dataService';
import { EventCard as EventCardType } from '../data/mockCards';
import { EventCard } from '../components/EventCard';
import { LogNowModal } from '../components/LogNowModal';

const TABS = ['All', 'Overdue', 'Upcoming', 'On Track'];

export const DashboardScreen = ({ navigation }: any) => {
  const { colors, typography, shape, isDark, sortMode } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState<EventCardType | null>(null);

  const fetchCards = async () => {
    try {
      const data = await DataService.getCards();
      setCards(data || []);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchCards();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchCards();
  };

  const handleLogNow = async (card: any) => {
    try {
      await DataService.addLog(card.id);
      fetchCards(); // Refresh the list to update progress bars
    } catch (error: any) {
      console.error('Logging error:', error);
    }
  };

  const handleDetailedLog = async (entry: any) => {
    if (!selectedCard) return;
    try {
      await DataService.addLog(selectedCard.id, entry.note, entry.location);
      setModalVisible(false);
      setSelectedCard(null);
      fetchCards();
    } catch (error: any) {
      console.error('Detailed logging error:', error);
    }
  };

  const sortedCards = [...cards].sort((a, b) => {
    if (sortMode === 'Alphabetical') {
      return a.name.localeCompare(b.name);
    }
    if (sortMode === 'Recently Added') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    // Default: Most Overdue (based on daysSince / meanInterval ratio or just daysSince)
    // We'll use status priority: red > yellow > green
    const statusWeight = { red: 3, yellow: 2, green: 1 };
    if (a.status !== b.status) {
      return (statusWeight[b.status as keyof typeof statusWeight] || 0) - (statusWeight[a.status as keyof typeof statusWeight] || 0);
    }
    return b.daysSince - a.daysSince;
  });

  const filteredCards = sortedCards.filter((c) => {
    if (activeTab === 'All')      return true;
    if (activeTab === 'Overdue')  return c.status === 'red';
    if (activeTab === 'Upcoming') return c.status === 'yellow';
    if (activeTab === 'On Track') return c.status === 'green';
    return true;
  });

  // Summary counts
  const overdue   = cards.filter((c) => c.status === 'red').length;
  const upcoming  = cards.filter((c) => c.status === 'yellow').length;
  const onTrack   = cards.filter((c) => c.status === 'green').length;

  const renderHeader = () => (
    <View>
      {/* ── App Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={[styles.appTitle, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
            The Last Time I
          </Text>
          <Text style={[styles.appSubtitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
            {cards.length} things tracked
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate('Settings')}
          style={[styles.avatarBtn, { backgroundColor: colors.bgSurface2, borderColor: colors.border }]}
        >
          <Feather name="user" size={17} color={colors.textSecondary} />
        </Pressable>
      </View>

      {/* ── Status Summary Row ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.summaryRow}
      >
        <View style={[styles.summaryChip, { backgroundColor: colors.statusRedBg, borderColor: colors.statusRed + '40' }]}>
          <View style={[styles.summaryDot, { backgroundColor: colors.statusRed }]} />
          <Text style={[styles.summaryText, { color: colors.statusRed, fontFamily: typography.fonts.mono }]}>
            {overdue} overdue
          </Text>
        </View>
        <View style={[styles.summaryChip, { backgroundColor: colors.statusYellowBg, borderColor: colors.statusYellow + '40' }]}>
          <View style={[styles.summaryDot, { backgroundColor: colors.statusYellow }]} />
          <Text style={[styles.summaryText, { color: colors.statusYellow, fontFamily: typography.fonts.mono }]}>
            {upcoming} upcoming
          </Text>
        </View>
        <View style={[styles.summaryChip, { backgroundColor: colors.statusGreenBg, borderColor: colors.statusGreen + '40' }]}>
          <View style={[styles.summaryDot, { backgroundColor: colors.statusGreen }]} />
          <Text style={[styles.summaryText, { color: colors.statusGreen, fontFamily: typography.fonts.mono }]}>
            {onTrack} on track
          </Text>
        </View>
      </ScrollView>

      {/* ── Filter Tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabPill,
                isActive
                  ? { backgroundColor: colors.accent }
                  : { backgroundColor: colors.bgSurface2, borderColor: colors.border, borderWidth: 1 },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    fontFamily: typography.fonts.body,
                    color: isActive ? (isDark ? '#0C0C0A' : '#FFFFFF') : colors.textSecondary,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ── Section label ── */}
      <View style={styles.sectionLabel}>
        <Text style={[styles.sectionLabelText, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
          {filteredCards.length} {activeTab === 'All' ? 'items' : activeTab.toLowerCase()}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <FlatList
        data={filteredCards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 120 }]}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
        renderItem={({ item }) => (
          <EventCard
            card={item}
            onLogNow={() => handleLogNow(item)}
            onPress={() => navigation.navigate('CardDetail', { cardId: item.id })}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Feather name="inbox" size={32} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
                Nothing here
              </Text>
            </View>
          ) : null
        }
      />

      {/* ── FAB ── */}
      <Pressable
        style={[
          styles.fab,
          {
            bottom: insets.bottom + 76,
            backgroundColor: colors.accent,
            borderRadius: shape.radius.pill,
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: isDark ? 0.3 : 0.35,
            shadowRadius: 18,
            elevation: 8,
          },
        ]}
        onPress={() => navigation.navigate('AddCardModal')}
        android_ripple={{ color: colors.accentDim, radius: 28 }}
      >
        <Feather name="plus" size={22} color={isDark ? '#0C0C0A' : '#FFFFFF'} />
      </Pressable>

      {selectedCard && (
        <LogNowModal
          visible={modalVisible}
          card={selectedCard}
          onConfirm={handleDetailedLog}
          onDismiss={() => { setModalVisible(false); setSelectedCard(null); }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  appSubtitle: {
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 0.2,
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryRow: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 8,
  },
  summaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    gap: 6,
  },
  summaryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  summaryText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  tabsRow: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
  },
  tabText: {
    fontSize: 13,
  },
  sectionLabel: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
  },
  sectionLabelText: {
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  listContent: {
    paddingTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 54,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
