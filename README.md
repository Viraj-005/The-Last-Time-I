# 🌙 The Last Time I — Luxury Rhythm Tracker

![Hero Image](./assets/hero.png)

[![Expo](https://img.shields.io/badge/Expo-54.0-black?style=for-the-badge&logo=expo)](https://expo.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-blueviolet?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Aesthetic](https://img.shields.io/badge/Aesthetic-Obsidian%20Gold-goldenrod?style=for-the-badge)](https://github.com/yourusername/the-last-time-i)

**The Last Time I** is a premium mobile application designed to track the cadence of your life. Moving away from clinical utility, it embraces a high-end, obsidian-and-gold aesthetic to make personal reflection feel like a ritual rather than a chore.

---

## ✨ Key Features

- **🏆 Luxury Dashboard**: An elegant, card-based interface providing a high-level view of your life's rhythms.
- **☁️ Cloud Synchronization**: Securely backed by Supabase with Row Level Security (RLS) to ensure your data is private and always in sync.
- **📊 Precision Analytics**: Beautifully crafted "Activity Rhythm" charts and record tracking for your longest and shortest gaps.
- **🌗 Global Themes**: Seamlessly switch between Obsidian (Dark), Ivory (Light), and System modes with persisted preferences.
- **🔒 Secure Auth**: A sophisticated login and signup flow with real-time session management.
- **📥 Data Ownership**: Export your entire log history to CSV directly from your device.

---

## 🛠️ Technology Stack

- **Frontend**: React Native (Expo SDK 54)
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL + Authentication)
- **Styling**: Custom Theme Engine (Vanilla StyleSheet)
- **Icons**: Feather Icons
- **Fonts**: Outfit (Display) & JetBrains Mono (Data)

---

## 📸 Screen Gallery

### 1. The Dashboard
*Your central hub. Grouped by status (Overdue, Upcoming, On Track) and sorted by your personal preference.*

### 2. Analytics & Insights
*Visualizing your momentum with custom bar charts and historical records calculated from real database logs.*

### 3. Detailed Timelines
*Deep dive into every log entry with notes, locations, and time-stamped history.*

### 4. Custom Settings
*A refined accordion-based settings menu for controlling every aspect of the app experience.*

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Expo Go app on your mobile device
- A Supabase project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/the-last-time-i.git
   cd the-last-time-i
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Initialize Database**
   Run the SQL provided in `supabase_schema.sql` within your Supabase SQL Editor to set up the tables and RLS policies.

5. **Start the app**
   ```bash
   npx expo start
   ```

---

## 🎨 Design Philosophy
The app follows a **Human-Crafted** design philosophy. We avoid garish colors and clinical layouts in favor of:
- **Obsidian & Gold**: Deep blacks and warm metallics for a premium feel.
- **Micro-animations**: Subtle transitions and layout animations for interactive feedback.
- **Precision Typography**: Combining the warmth of *Outfit* with the technical clarity of *JetBrains Mono*.

---

## 📄 License
This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

*Crafted with 🖤 for the rhythms of life.*
