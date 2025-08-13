import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const dbHelpers = {
  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createUser(user: any) {
    const { data, error } = await supabase
      .from('users')
      .insert([user])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getProperties() {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createProperty(property: any) {
    const { data, error } = await supabase
      .from('properties')
      .insert([property])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getPropertyRequests() {
    const { data, error } = await supabase
      .from('property_requests')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getPriceEstimations() {
    const { data, error } = await supabase
      .from('price_estimations')
      .select(`
        *,
        estimation_responses (
          id,
          agent_id,
          price,
          comment,
          created_at
        )
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getSaleNotifications() {
    const { data, error } = await supabase
      .from('sale_notifications')
      .select('*')
      .order('sale_date', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getAddresses() {
    const { data, error } = await supabase
      .from('addresses')
      .select(`
        *,
        districts (
          *,
          neighborhoods (*)
        )
      `)
      .order('city');
    
    if (error) throw error;
    return data;
  },

  async getPages() {
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true)
      .order('order_index');
    
    if (error) throw error;
    return data;
  },

  async getAnnouncements() {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getSupportTickets(userId?: string) {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        support_responses (
          id,
          user_id,
          message,
          is_admin,
          created_at
        )
      `);
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getExchangeOffers(userId: string) {
    const { data, error } = await supabase
      .from('exchange_offers')
      .select('*')
      .eq('to_user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getAuctionBids(propertyOwnerId: string) {
    const { data, error } = await supabase
      .from('auction_bids')
      .select(`
        *,
        properties!inner (
          id,
          title,
          agent_id
        )
      `)
      .eq('properties.agent_id', propertyOwnerId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getSharedSaleOffers(propertyOwnerId: string) {
    const { data, error } = await supabase
      .from('shared_sale_offers')
      .select('*')
      .eq('property_owner_id', propertyOwnerId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }
};