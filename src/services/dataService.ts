import { supabase } from '../lib/supabase';

// ─────────────────────────────────────────────────────────
// DATA SERVICE — The bridge between your app and Supabase
// ─────────────────────────────────────────────────────────

export const DataService = {
  /**
   * Fetch all cards for the logged-in user
   */
  async getCards() {
    const { data, error } = await supabase
      .from('cards')
      .select(`
        *,
        logs (*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Hydrate cards with calculated fields
    return (data || []).map(card => {
      const logs = card.logs || [];
      const latestLog = logs.length > 0 
        ? logs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
        : null;

      let daysSince = 0;
      if (latestLog) {
        const diffTime = Math.abs(new Date().getTime() - new Date(latestLog.timestamp).getTime());
        daysSince = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }

      return {
        ...card,
        meanInterval: card.mean_interval,
        daysSince,
        logs: logs
      };
    });
  },

  /**
   * Fetch a single card by ID with its logs
   */
  async getCardById(cardId: string) {
    const { data, error } = await supabase
      .from('cards')
      .select(`
        *,
        logs (*)
      `)
      .eq('id', cardId)
      .single();

    if (error) throw error;

    const logs = data.logs || [];
    const latestLog = logs.length > 0 
      ? logs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
      : null;

    let daysSince = 0;
    if (latestLog) {
      const diffTime = Math.abs(new Date().getTime() - new Date(latestLog.timestamp).getTime());
      daysSince = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    return {
      ...data,
      meanInterval: data.mean_interval,
      daysSince,
      logs: logs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    };
  },

  /**
   * Create a new tracking card
   */
  async createCard(name: string, icon: string, category: string) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cards')
      .insert([
        { 
          name, 
          icon, 
          category,
          user_id: userData.user.id 
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Log a new entry for a specific card
   */
  async addLog(cardId: string, note?: string, location?: string) {
    const { data, error } = await supabase
      .from('logs')
      .insert([
        {
          card_id: cardId,
          note,
          location,
          timestamp: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete a card and all its logs
   */
  async deleteCard(cardId: string) {
    const { error } = await supabase
      .from('cards')
      .delete()
      .match({ id: cardId });

    if (error) throw error;
  }
};
