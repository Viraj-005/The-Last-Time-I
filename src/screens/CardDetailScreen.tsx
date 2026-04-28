import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { DataService } from '../services/dataService';
import { ActivityIndicator, Alert } from 'react-native';

export const CardDetailScreen = ({ route, navigation }: any) => {
  const { colors, typography, shape, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [card, setCard] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [logging, setLogging] = React.useState(false);

  const cardId = route.params?.cardId;

  const fetchCardDetails = async () => {
    try {
      const data = await DataService.getCardById(cardId);
      setCard(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (cardId) fetchCardDetails();
  }, [cardId]);

  const handleLogNow = async () => {
    setLogging(true);
    try {
      await DataService.addLog(cardId);
      await fetchCardDetails(); // Refresh
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLogging(false);
    }
  };

  if (loading || !card) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary, justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const getStatusLabel = () => {
    if (card.status === 'green')  return { label: 'On track',   color: colors.statusGreen };
    if (card.status === 'yellow') return { label: 'Approaching', color: colors.statusYellow };
    return { label: 'Overdue', color: colors.statusRed };
  };

  const { label: statusLabel, color: statusColor } = getStatusLabel();

  const renderHeader = () => (
    <View>
      {/* Back */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={[styles.backBtn, { paddingTop: insets.top + 8 }]}
      >
        <Feather name="arrow-left" size={20} color={colors.textSecondary} />
        <Text style={[styles.backText, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
          Back
        </Text>
      </Pressable>

      {/* Hero */}
      <View style={[styles.heroSection, { borderBottomColor: colors.border }]}>
        <View style={styles.heroRow}>
          <Text style={styles.heroEmoji}>{card.icon}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
            <View style={[styles.statusBadgeDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusBadgeText, { color: statusColor, fontFamily: typography.fonts.mono }]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        <Text style={[styles.cardName, { color: colors.textPrimary, fontFamily: typography.fonts.display }]}>
          {card.name}
        </Text>
        <Text style={[styles.daysSince, { color: statusColor, fontFamily: typography.fonts.mono }]}>
          {card.daysSince} days since last entry
        </Text>

        {/* Stats Row */}
        <View style={[styles.statsRow, { backgroundColor: colors.bgSurface1, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
              {card.meanInterval ?? '—'}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              avg interval
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
              {card.logs.length}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              total logs
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.textPrimary, fontFamily: typography.fonts.mono }]}>
              {card.meanInterval ? card.meanInterval + 8 : '—'}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted, fontFamily: typography.fonts.body }]}>
              longest gap
            </Text>
          </View>
        </View>

        {/* Insight */}
        {card.meanInterval ? (
          <View style={[styles.insight, { backgroundColor: colors.accentSurface, borderLeftColor: colors.accent }]}>
            <Feather name="zap" size={13} color={colors.accent} style={{ marginRight: 8 }} />
            <Text style={[styles.insightText, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
              You usually do this every{' '}
              <Text style={{ color: colors.accent, fontWeight: '600' }}>{card.meanInterval} days</Text>.
              It's been{' '}
              <Text style={{ color: card.status === 'red' ? colors.statusRed : colors.accent, fontWeight: '600' }}>
                {card.daysSince} days
              </Text>.
            </Text>
          </View>
        ) : null}

        {/* Log Now */}
        <Pressable
          onPress={handleLogNow}
          disabled={logging}
          style={[styles.logBtn, { backgroundColor: colors.accent, borderRadius: shape.radius.sm, opacity: logging ? 0.7 : 1 }]}
        >
          {logging ? (
            <ActivityIndicator color={isDark ? '#0C0C0A' : '#FFFFFF'} />
          ) : (
            <>
              <Feather name="plus-circle" size={15} color={isDark ? '#0C0C0A' : '#FFFFFF'} />
              <Text style={[styles.logBtnText, { color: isDark ? '#0C0C0A' : '#FFFFFF', fontFamily: typography.fonts.body }]}>
                Log Now
              </Text>
            </>
          )}
        </Pressable>
      </View>

      {/* History label */}
      <Text style={[styles.historyLabel, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
        HISTORY
      </Text>
    </View>
  );

  const renderFooter = () => (
    <Pressable style={[styles.exportBtn, { borderColor: colors.border, borderRadius: shape.radius.sm }]}>
      <Feather name="download" size={14} color={colors.accent} />
      <Text style={[styles.exportText, { color: colors.accent, fontFamily: typography.fonts.body }]}>
        Export history as PDF
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <FlatList
        data={card.logs}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const isLast = index === card.logs.length - 1;
          const date = new Date(item.timestamp);
          const formatted = date.toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
          });

          return (
            <View style={styles.timelineRow}>
              {/* Timeline */}
              <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, { backgroundColor: colors.accent }]} />
                {!isLast && (
                  <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />
                )}
              </View>

              {/* Content */}
              <View style={[styles.timelineContent, { marginBottom: isLast ? 0 : 24 }]}>
                <View style={styles.timelineHeader}>
                  <Text style={[styles.timelineDate, { color: colors.textPrimary, fontFamily: typography.fonts.body }]}>
                    {formatted}
                  </Text>
                  {!isLast && (
                  <Text style={[styles.timelineInterval, { color: colors.accent, fontFamily: typography.fonts.mono }]}>
                    ↑ Entry
                  </Text>
                  )}
                </View>
                {isLast && (
                  <Text style={[styles.timelineMeta, { color: colors.textMuted }]}>First entry</Text>
                )}
                {item.location && (
                  <View style={styles.timelineMeta2}>
                    <Feather name="map-pin" size={11} color={colors.textMuted} />
                    <Text style={[styles.timelineMetaText, { color: colors.textMuted, fontFamily: typography.fonts.mono }]}>
                      {' '}{item.location}
                    </Text>
                  </View>
                )}
                {item.note && (
                  <Text style={[styles.timelineNote, { color: colors.textSecondary, fontFamily: typography.fonts.body }]}>
                    "{item.note}"
                  </Text>
                )}
                {item.photoUri && (
                  <Image source={{ uri: item.photoUri }} style={styles.thumb} />
                )}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backText: { fontSize: 15 },
  heroSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroEmoji: { fontSize: 44 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
  },
  statusBadgeDot: { width: 6, height: 6, borderRadius: 3 },
  statusBadgeText: { fontSize: 12, fontWeight: '500' },
  cardName: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  daysSince: { fontSize: 13, marginBottom: 20 },
  statsRow: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '500', marginBottom: 2 },
  statLbl: { fontSize: 11 },
  statDivider: { width: 1, marginHorizontal: 8 },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderLeftWidth: 2,
    paddingLeft: 12,
    paddingVertical: 10,
    paddingRight: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  insightText: { fontSize: 14, lineHeight: 20, flex: 1 },
  logBtn: {
    height: 46,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logBtnText: { color: '#0C0C0A', fontSize: 14, fontWeight: '700' },
  historyLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    marginTop: 20,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { width: 20, alignItems: 'center', marginRight: 12 },
  timelineDot: { width: 9, height: 9, borderRadius: 4.5, marginTop: 4 },
  timelineLine: { width: 1, flex: 1, marginTop: 6 },
  timelineContent: { flex: 1 },
  timelineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  timelineDate: { fontSize: 14, fontWeight: '600' },
  timelineInterval: { fontSize: 11 },
  timelineMeta: { fontSize: 12 },
  timelineMeta2: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  timelineMetaText: { fontSize: 11 },
  timelineNote: { fontSize: 13, fontStyle: 'italic', marginTop: 4, lineHeight: 19 },
  thumb: { width: 80, height: 80, borderRadius: 8, marginTop: 8 },
  exportBtn: {
    borderWidth: 1,
    height: 46,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
  },
  exportText: { fontSize: 14 },
});
