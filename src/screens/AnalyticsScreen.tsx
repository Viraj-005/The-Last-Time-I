import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { DataService } from '../services/dataService';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export const AnalyticsScreen = () => {
  const { colors, typography, isDark, shape } = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const data = await DataService.getCards();
      setCards(data || []);
    } catch (error) {
      console.error('Analytics Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Calculations
  const totalLogs = cards.reduce((acc, card) => acc + (card.logs?.length || 0), 0);
  
  const getRecords = () => {
    if (cards.length === 0) return { longest: null, shortest: null };
    
    let longest = cards[0];
    let shortest = cards.find(c => c.daysSince > 0) || cards[0];
    
    cards.forEach(card => {
      if (card.daysSince > longest.daysSince) longest = card;
      if (card.daysSince > 0 && card.daysSince < shortest.daysSince) shortest = card;
    });
    
    return { longest, shortest };
  };

  const records = getRecords();

  // Activity Rhythm Calculation (Logs per day of week)
  const getActivityData = () => {
    const days = [0, 0, 0, 0, 0, 0, 0]; // Mon, Tue, Wed, Thu, Fri, Sat, Sun
    
    cards.forEach(card => {
      card.logs?.forEach((log: any) => {
        const date = new Date(log.created_at);
        let dayIdx = date.getDay() - 1;
        if (dayIdx === -1) dayIdx = 6; // Sunday
        days[dayIdx]++;
      });
    });

    const max = Math.max(...days, 1);
    return days.map(count => ({
      count,
      height: Math.max((count / max) * 100, 4), // Min height 4 for visibility
    }));
  };

  const activityData = getActivityData();

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary, justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
            Insights
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
            YOUR LIFE’S MOMENTUM
          </Text>
        </View>

        {/* Global Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.accentSurface }]}>
              <Feather name="activity" size={16} color={colors.accent} />
            </View>
            <Text style={[styles.statVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
              {totalLogs}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              Total Logs
            </Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.statusGreenBg }]}>
              <Feather name="grid" size={16} color={colors.statusGreen} />
            </View>
            <Text style={[styles.statVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
              {cards.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              Tracked Items
            </Text>
          </View>
        </View>

        {/* Activity Rhythm Section */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
          ACTIVITY RHYTHM
        </Text>
        <View style={[styles.chartBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
           <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: colors.textPrimary, fontFamily: typography.fonts.body }]}>
                  Weekly Consistency
                </Text>
                <Text style={[styles.chartSubtitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
                  LOGS BY DAY
                </Text>
              </View>
              <View style={[styles.trendBadge, { backgroundColor: colors.statusGreenBg }]}>
                <Feather name="trending-up" size={10} color={colors.statusGreen} />
                <Text style={[styles.trendText, { color: colors.statusGreen, fontFamily: typography.fonts.mono }]}>+8%</Text>
              </View>
           </View>

           <View style={styles.chartArea}>
              {/* Y-Axis Grid Lines */}
              <View style={styles.gridContainer}>
                {[1, 2, 3].map((i) => (
                  <View key={i} style={[styles.gridLine, { borderBottomColor: colors.border, opacity: 0.5 }]} />
                ))}
              </View>

              <View style={styles.chartContent}>
                {activityData.map((data, i) => (
                  <View key={i} style={styles.chartCol}>
                    <View style={[
                      styles.chartBar, 
                      { 
                        height: data.height, 
                        backgroundColor: data.count > 0 ? colors.accent : colors.borderStrong,
                        shadowColor: colors.accent,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: data.count > 0 ? 0.3 : 0,
                        shadowRadius: 8,
                        elevation: data.count > 0 ? 4 : 0,
                      }
                    ]} />
                    <Text style={[styles.chartDay, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
                      {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i]}
                    </Text>
                    <Text style={[styles.chartCount, { color: data.count > 0 ? colors.textPrimary : 'transparent', fontFamily: typography.fonts.mono }]}>
                      {data.count}
                    </Text>
                  </View>
                ))}
              </View>
           </View>
        </View>

        {/* Records Section */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
          RECORDS
        </Text>
        
        {cards.length > 0 ? (
          <View style={styles.recordsRow}>
            {/* Longest Gap */}
            <View style={[styles.recordCard, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
              <View style={[styles.recordHeader]}>
                <View style={[styles.miniIcon, { backgroundColor: colors.statusRedBg }]}>
                  <Feather name="clock" size={12} color={colors.statusRed} />
                </View>
                <Text style={[styles.recordTag, { color: colors.statusRed, fontFamily: typography.fonts.mono }]}>
                  LONGEST
                </Text>
              </View>
              <Text style={[styles.recordVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
                {records.longest?.daysSince || 0}d
              </Text>
              <Text style={[styles.recordName, { color: colors.textSecondary, fontFamily: typography.fonts.body }]} numberOfLines={1}>
                {records.longest?.icon} {records.longest?.name}
              </Text>
            </View>

            {/* Shortest Gap */}
            <View style={[styles.recordCard, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
              <View style={[styles.recordHeader]}>
                <View style={[styles.miniIcon, { backgroundColor: colors.statusGreenBg }]}>
                  <Feather name="zap" size={12} color={colors.statusGreen} />
                </View>
                <Text style={[styles.recordTag, { color: colors.statusGreen, fontFamily: typography.fonts.mono }]}>
                  SHORTEST
                </Text>
              </View>
              <Text style={[styles.recordVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
                {records.shortest?.daysSince || 0}d
              </Text>
              <Text style={[styles.recordName, { color: colors.textSecondary, fontFamily: typography.fonts.body }]} numberOfLines={1}>
                {records.shortest?.icon} {records.shortest?.name}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.emptyBox, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              Add some rhythms to see your analytics.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 10, letterSpacing: 1.5, marginTop: 4 },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  statBox: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statVal: { fontSize: 28, fontWeight: '700', marginBottom: 2 },
  statLabel: { fontSize: 12 },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginLeft: 24,
    marginBottom: 12,
  },
  chartBox: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 32,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  chartTitle: { fontSize: 16, fontWeight: '700' },
  chartSubtitle: { fontSize: 9, letterSpacing: 1, marginTop: 2 },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  trendText: { fontSize: 10, fontWeight: '600' },
  chartArea: {
    height: 160,
    justifyContent: 'flex-end',
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 40,
    justifyContent: 'space-between',
  },
  gridLine: {
    width: '100%',
    borderBottomWidth: 1,
  },
  chartContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingHorizontal: 4,
  },
  chartCol: { alignItems: 'center', width: (width - 80) / 7 },
  chartBar: { width: 14, borderRadius: 7 },
  chartDay: { fontSize: 9, marginTop: 12, letterSpacing: 0.5 },
  chartCount: { fontSize: 9, marginTop: 4, fontWeight: '600' },
  recordsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  recordCard: {
    flex: 1,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  miniIcon: {
    width: 20,
    height: 20,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordTag: { fontSize: 9, fontWeight: '700' },
  recordVal: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  recordName: { fontSize: 12, opacity: 0.8 },
  emptyBox: {
    marginHorizontal: 20,
    padding: 32,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 32,
  },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
