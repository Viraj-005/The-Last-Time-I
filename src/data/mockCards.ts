export type LogEntry = {
  id: string;
  timestamp: string; // ISO 8601
  location?: string;
  note?: string;
  photoUri?: string;
};

export type EventCard = {
  id: string;
  name: string;
  icon: string;
  category: 'vehicle' | 'home' | 'health' | 'pet' | 'wellness' | 'tech';
  logs: LogEntry[];
  meanInterval: number | null;
  daysSince: number;
  status: 'green' | 'yellow' | 'red';
  notifyAt: number;
};

// Helper to generate realistic ISO timestamps relative to today
const generateDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

export const mockCards: EventCard[] = [
  {
    id: '1',
    name: 'Oil Change',
    icon: '🚗',
    category: 'vehicle',
    daysSince: 22,
    meanInterval: 90,
    status: 'green',
    notifyAt: 0.9,
    logs: [
      {
        id: 'l1',
        timestamp: generateDate(22),
        note: 'Used Mobil 1 synthetic',
        location: 'Colombo, LK',
        photoUri: 'https://via.placeholder.com/72',
      },
      { id: 'l2', timestamp: generateDate(22 + 88), location: 'Colombo, LK' },
      { id: 'l3', timestamp: generateDate(22 + 88 + 92) },
      { id: 'l4', timestamp: generateDate(22 + 88 + 92 + 95) },
      { id: 'l5', timestamp: generateDate(22 + 88 + 92 + 95 + 84) },
      { id: 'l6', timestamp: generateDate(22 + 88 + 92 + 95 + 84 + 90) },
      { id: 'l7', timestamp: generateDate(22 + 88 + 92 + 95 + 84 + 90 + 91) },
    ],
  },
  {
    id: '2',
    name: 'AC Filter',
    icon: '❄️',
    category: 'home',
    daysSince: 78,
    meanInterval: 85,
    status: 'yellow',
    notifyAt: 0.9,
    logs: [
      { id: 'l8', timestamp: generateDate(78) },
      { id: 'l9', timestamp: generateDate(78 + 82) },
      { id: 'l10', timestamp: generateDate(78 + 82 + 81) },
      { id: 'l11', timestamp: generateDate(78 + 82 + 81 + 83) },
    ],
  },
  {
    id: '3',
    name: 'Toothbrush',
    icon: '🪥',
    category: 'health',
    daysSince: 142,
    meanInterval: 90,
    status: 'red',
    notifyAt: 0.9,
    logs: [
      { id: 'l12', timestamp: generateDate(142) },
      { id: 'l13', timestamp: generateDate(142 + 95) },
      { id: 'l14', timestamp: generateDate(142 + 95 + 92) },
      { id: 'l15', timestamp: generateDate(142 + 95 + 92 + 97) },
      { id: 'l16', timestamp: generateDate(142 + 95 + 92 + 97 + 96) },
    ],
  },
  {
    id: '4',
    name: 'Vet Visit',
    icon: '🐕',
    category: 'pet',
    daysSince: 31,
    meanInterval: 180,
    status: 'green',
    notifyAt: 0.9,
    logs: [
      { id: 'l17', timestamp: generateDate(31) },
      { id: 'l18', timestamp: generateDate(31 + 180) },
      { id: 'l19', timestamp: generateDate(31 + 180 + 179) },
    ],
  },
  {
    id: '5',
    name: 'Fridge Clean',
    icon: '🧊',
    category: 'home',
    daysSince: 98,
    meanInterval: 90,
    status: 'red',
    notifyAt: 0.9,
    logs: [
      { id: 'l20', timestamp: generateDate(98) },
      { id: 'l21', timestamp: generateDate(98 + 91) },
    ],
  },
  {
    id: '6',
    name: 'Laptop Backup',
    icon: '💻',
    category: 'tech',
    daysSince: 12,
    meanInterval: 30,
    status: 'green',
    notifyAt: 0.9,
    logs: [
      { id: 'l22', timestamp: generateDate(12) },
      { id: 'l23', timestamp: generateDate(12 + 30) },
      { id: 'l24', timestamp: generateDate(12 + 30 + 29) },
      { id: 'l25', timestamp: generateDate(12 + 30 + 29 + 31) },
      { id: 'l26', timestamp: generateDate(12 + 30 + 29 + 31 + 28) },
      { id: 'l27', timestamp: generateDate(12 + 30 + 29 + 31 + 28 + 32) },
    ],
  },
];
