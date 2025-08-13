/*
  # Complete Database Schema for Real Estate Platform

  1. New Tables
    - `users` - User accounts and profiles
    - `properties` - Property listings with all details
    - `property_requests` - Property search requests
    - `price_estimations` - Price estimation requests
    - `estimation_responses` - Responses to price estimations
    - `sale_notifications` - Sale notifications for statistics
    - `exchange_offers` - Property exchange offers
    - `auction_bids` - Auction bids for properties
    - `shared_sale_offers` - Shared sale participation offers
    - `price_ratings` - Property price ratings/votes
    - `messages` - User messaging system
    - `support_tickets` - Support ticket system
    - `support_responses` - Support ticket responses
    - `announcements` - System announcements
    - `pages` - CMS pages (corporate, security, guide)
    - `addresses` - Turkish address hierarchy
    - `districts` - District data
    - `neighborhoods` - Neighborhood data

  2. Security
    - Enable RLS on all tables
    - Add comprehensive policies for data access
    - Secure user data and admin functions

  3. Sample Data
    - Complete sample dataset for immediate use
    - Real estate properties in Turkish locations
    - User accounts and interactions
    - Statistical data for analytics
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  phone_number text,
  company_name text,
  avatar text,
  is_admin boolean DEFAULT false,
  status text DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING', 'SUSPENDED')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Addresses hierarchy
CREATE TABLE IF NOT EXISTS addresses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  city text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS districts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  address_id uuid REFERENCES addresses(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS neighborhoods (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  district_id uuid REFERENCES districts(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_number integer UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL,
  property_type text NOT NULL CHECK (property_type IN ('KONUT', 'ARSA', 'TARLA', 'IS_YERI')),
  sale_type text NOT NULL DEFAULT 'NORMAL' CHECK (sale_type IN ('NORMAL', 'TAKAS', 'PAYLI', 'ACIK_ARTIRMA')),
  residential_type text CHECK (residential_type IN ('DAIRE', 'DUBLEKS', 'TRIPLEX', 'MUSTAKIL_EV', 'VILLA', 'RESIDENCE', 'LOFT', 'STUDYO', 'CATI_DUBLEKSI', 'BAHCE_DUBLEKSI', 'KOSK', 'YALI', 'DAG_EVI', 'TINY_HOUSE')),
  building_age integer,
  room_count text,
  zoning_status text CHECK (zoning_status IN ('KONUT', 'TICARET', 'SANAYI', 'TARIM', 'TURIZM', 'EGITIM', 'SAGLIK', 'SOSYAL_TESIS', 'PARK', 'REKREASYON', 'SPOR_ALANI', 'DEPOLAMA', 'AKARYAKIT', 'RESMI_KURUM', 'ASKERI_ALAN')),
  block_number integer,
  parcel_number integer,
  title_deed_status text CHECK (title_deed_status IN ('HISSELI', 'MUSTAKIL', 'KAT_IRTIFAKI', 'KAT_MULKIYETI', 'IFRAZLI', 'TEVHIDLI', 'SUYULU', 'IPOTEKLI')),
  far_ratio numeric,
  height_limit text,
  images jsonb DEFAULT '[]',
  address text NOT NULL,
  city text NOT NULL,
  district text NOT NULL,
  neighborhood text NOT NULL,
  coordinates jsonb NOT NULL,
  size numeric NOT NULL,
  agent_id uuid REFERENCES users(id) ON DELETE CASCADE,
  commission_type text NOT NULL DEFAULT '50',
  commission_fee numeric,
  exchange_requirements jsonb,
  shared_sale_details jsonb,
  auction_details jsonb,
  status text DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING', 'SOLD')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Property requests table
CREATE TABLE IF NOT EXISTS property_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid REFERENCES users(id) ON DELETE CASCADE,
  property_type text NOT NULL CHECK (property_type IN ('KONUT', 'ARSA', 'TARLA', 'IS_YERI')),
  min_price numeric,
  max_price numeric,
  city text NOT NULL,
  district text,
  neighborhood text,
  size_min numeric,
  size_max numeric,
  rooms_min integer,
  rooms_max integer,
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Price estimations table
CREATE TABLE IF NOT EXISTS price_estimations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid REFERENCES users(id) ON DELETE CASCADE,
  property_type text NOT NULL CHECK (property_type IN ('KONUT', 'ARSA', 'TARLA', 'IS_YERI')),
  address text NOT NULL,
  coordinates jsonb NOT NULL,
  initial_price numeric NOT NULL,
  property_details jsonb,
  status text DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
  created_at timestamptz DEFAULT now()
);

-- Estimation responses table
CREATE TABLE IF NOT EXISTS estimation_responses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  estimation_id uuid REFERENCES price_estimations(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES users(id) ON DELETE CASCADE,
  price numeric NOT NULL,
  comment text,
  created_at timestamptz DEFAULT now()
);

-- Sale notifications table
CREATE TABLE IF NOT EXISTS sale_notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid REFERENCES users(id) ON DELETE CASCADE,
  property_type text NOT NULL CHECK (property_type IN ('KONUT', 'ARSA', 'TARLA', 'IS_YERI')),
  address text NOT NULL,
  coordinates jsonb NOT NULL,
  price numeric NOT NULL,
  size numeric NOT NULL,
  rooms integer,
  description text,
  sale_date timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Exchange offers table
CREATE TABLE IF NOT EXISTS exchange_offers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  to_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  target_property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  offered_property jsonb NOT NULL,
  exchange_type text NOT NULL CHECK (exchange_type IN ('TASINMAZ_NAKIT', 'TASINMAZ_ALTIN', 'TASINMAZ_ARAC', 'TASINMAZ_SADECE')),
  additional_payment numeric,
  message text,
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Auction bids table
CREATE TABLE IF NOT EXISTS auction_bids (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  bidder_id uuid REFERENCES users(id) ON DELETE CASCADE,
  bid_amount numeric NOT NULL,
  bid_order integer NOT NULL,
  message text,
  status text DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'OUTBID', 'WINNING')),
  created_at timestamptz DEFAULT now()
);

-- Shared sale offers table
CREATE TABLE IF NOT EXISTS shared_sale_offers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  buyer_id uuid REFERENCES users(id) ON DELETE CASCADE,
  property_owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  shares integer NOT NULL,
  total_amount numeric NOT NULL,
  price_per_share numeric NOT NULL,
  message text,
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Price ratings table
CREATE TABLE IF NOT EXISTS price_ratings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  rating text NOT NULL CHECK (rating IN ('LOW', 'NORMAL', 'HIGH')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(property_id, user_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  to_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  content text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Support tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('TEKNIK', 'FATURA', 'GENEL', 'OZELLIK', 'HATA')),
  priority text NOT NULL CHECK (priority IN ('DUSUK', 'ORTA', 'YUKSEK', 'ACIL')),
  status text DEFAULT 'ACIK' CHECK (status IN ('ACIK', 'DEVAM_EDIYOR', 'BEKLEMEDE', 'COZULDU', 'KAPALI')),
  assigned_to uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Support responses table
CREATE TABLE IF NOT EXISTS support_responses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id uuid REFERENCES support_tickets(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  content text NOT NULL,
  type text NOT NULL CHECK (type IN ('INFO', 'WARNING', 'SUCCESS', 'URGENT')),
  priority text NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  is_active boolean DEFAULT true,
  is_pinned boolean DEFAULT false,
  target_audience text DEFAULT 'ALL' CHECK (target_audience IN ('ALL', 'AGENTS', 'ADMINS')),
  expires_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Announcement reads table
CREATE TABLE IF NOT EXISTS announcement_reads (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  announcement_id uuid REFERENCES announcements(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  read_at timestamptz DEFAULT now(),
  UNIQUE(announcement_id, user_id)
);

-- Pages table (CMS)
CREATE TABLE IF NOT EXISTS pages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  content text NOT NULL,
  category text NOT NULL CHECK (category IN ('KURUMSAL', 'GUVENLIK', 'REHBER')),
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhoods ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_estimations ENABLE ROW LEVEL SECURITY;
ALTER TABLE estimation_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_sale_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcement_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users policies
CREATE POLICY "Users can read all user profiles" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Admins can manage all users" ON users FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Address policies (public read)
CREATE POLICY "Anyone can read addresses" ON addresses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read districts" ON districts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read neighborhoods" ON neighborhoods FOR SELECT TO authenticated USING (true);

-- Properties policies
CREATE POLICY "Anyone can read active properties" ON properties FOR SELECT TO authenticated USING (status = 'ACTIVE');
CREATE POLICY "Users can manage own properties" ON properties FOR ALL TO authenticated USING (auth.uid() = agent_id);
CREATE POLICY "Admins can manage all properties" ON properties FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Property requests policies
CREATE POLICY "Anyone can read property requests" ON property_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can manage own requests" ON property_requests FOR ALL TO authenticated USING (auth.uid() = agent_id);

-- Price estimations policies
CREATE POLICY "Anyone can read price estimations" ON price_estimations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create price estimations" ON price_estimations FOR INSERT TO authenticated WITH CHECK (auth.uid() = agent_id);
CREATE POLICY "Users can update own estimations" ON price_estimations FOR UPDATE TO authenticated USING (auth.uid() = agent_id);

-- Estimation responses policies
CREATE POLICY "Anyone can read estimation responses" ON estimation_responses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create estimation responses" ON estimation_responses FOR INSERT TO authenticated WITH CHECK (auth.uid() = agent_id);

-- Sale notifications policies
CREATE POLICY "Anyone can read sale notifications" ON sale_notifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create sale notifications" ON sale_notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = agent_id);

-- Exchange offers policies
CREATE POLICY "Users can read offers sent to them" ON exchange_offers FOR SELECT TO authenticated USING (auth.uid() = to_user_id OR auth.uid() = from_user_id);
CREATE POLICY "Users can create exchange offers" ON exchange_offers FOR INSERT TO authenticated WITH CHECK (auth.uid() = from_user_id);
CREATE POLICY "Users can update offers sent to them" ON exchange_offers FOR UPDATE TO authenticated USING (auth.uid() = to_user_id);

-- Auction bids policies
CREATE POLICY "Property owners can read bids for their properties" ON auction_bids FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND agent_id = auth.uid())
);
CREATE POLICY "Users can create auction bids" ON auction_bids FOR INSERT TO authenticated WITH CHECK (auth.uid() = bidder_id);

-- Shared sale offers policies
CREATE POLICY "Property owners can read offers for their properties" ON shared_sale_offers FOR SELECT TO authenticated USING (
  auth.uid() = property_owner_id OR auth.uid() = buyer_id
);
CREATE POLICY "Users can create shared sale offers" ON shared_sale_offers FOR INSERT TO authenticated WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Property owners can update offers" ON shared_sale_offers FOR UPDATE TO authenticated USING (auth.uid() = property_owner_id);

-- Price ratings policies
CREATE POLICY "Anyone can read price ratings" ON price_ratings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can rate properties" ON price_ratings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own ratings" ON price_ratings FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Users can read their messages" ON messages FOR SELECT TO authenticated USING (
  auth.uid() = from_user_id OR auth.uid() = to_user_id
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = from_user_id);
CREATE POLICY "Users can update their received messages" ON messages FOR UPDATE TO authenticated USING (auth.uid() = to_user_id);

-- Support tickets policies
CREATE POLICY "Users can read own tickets" ON support_tickets FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can read all tickets" ON support_tickets FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Users can create support tickets" ON support_tickets FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can update tickets" ON support_tickets FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Support responses policies
CREATE POLICY "Users can read responses to their tickets" ON support_responses FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM support_tickets WHERE id = ticket_id AND user_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Users can respond to tickets" ON support_responses FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Announcements policies
CREATE POLICY "Users can read active announcements" ON announcements FOR SELECT TO authenticated USING (
  is_active = true AND (
    target_audience = 'ALL' OR
    (target_audience = 'AGENTS' AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = false)) OR
    (target_audience = 'ADMINS' AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true))
  )
);
CREATE POLICY "Admins can manage announcements" ON announcements FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Announcement reads policies
CREATE POLICY "Users can manage own announcement reads" ON announcement_reads FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Pages policies
CREATE POLICY "Anyone can read active pages" ON pages FOR SELECT TO authenticated USING (is_active = true);
CREATE POLICY "Admins can manage pages" ON pages FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_properties_city_district ON properties(city, district);
CREATE INDEX IF NOT EXISTS idx_properties_property_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_sale_type ON properties(sale_type);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_agent_id ON properties(agent_id);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at);
CREATE INDEX IF NOT EXISTS idx_sale_notifications_coordinates ON sale_notifications USING GIN(coordinates);
CREATE INDEX IF NOT EXISTS idx_price_estimations_coordinates ON price_estimations USING GIN(coordinates);
CREATE INDEX IF NOT EXISTS idx_messages_users ON messages(from_user_id, to_user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);

-- Insert sample addresses
INSERT INTO addresses (id, city) VALUES 
  ('addr-1', 'Adıyaman'),
  ('addr-2', 'İstanbul'),
  ('addr-3', 'Ankara'),
  ('addr-4', 'İzmir')
ON CONFLICT (id) DO NOTHING;

-- Insert sample districts
INSERT INTO districts (id, address_id, name) VALUES 
  ('dist-1-1', 'addr-1', 'Kahta'),
  ('dist-1-2', 'addr-1', 'Merkez'),
  ('dist-2-1', 'addr-2', 'Kadıköy'),
  ('dist-2-2', 'addr-2', 'Beşiktaş'),
  ('dist-3-1', 'addr-3', 'Çankaya'),
  ('dist-3-2', 'addr-3', 'Keçiören'),
  ('dist-4-1', 'addr-4', 'Konak'),
  ('dist-4-2', 'addr-4', 'Karşıyaka')
ON CONFLICT (id) DO NOTHING;

-- Insert sample neighborhoods
INSERT INTO neighborhoods (id, district_id, name) VALUES 
  ('neigh-1-1-1', 'dist-1-1', 'Girne'),
  ('neigh-1-1-2', 'dist-1-1', 'Bayraktar'),
  ('neigh-1-1-3', 'dist-1-1', 'Çobanlı'),
  ('neigh-1-1-4', 'dist-1-1', 'Cumhuriyet'),
  ('neigh-1-1-5', 'dist-1-1', 'Karşıyaka'),
  ('neigh-1-1-6', 'dist-1-1', 'Merkez'),
  ('neigh-2-1-1', 'dist-2-1', 'Caferağa'),
  ('neigh-2-1-2', 'dist-2-1', 'Fenerbahçe'),
  ('neigh-2-2-1', 'dist-2-2', 'Levent'),
  ('neigh-2-2-2', 'dist-2-2', 'Etiler'),
  ('neigh-3-1-1', 'dist-3-1', 'Kızılay'),
  ('neigh-3-1-2', 'dist-3-1', 'Bahçelievler'),
  ('neigh-4-1-1', 'dist-4-1', 'Alsancak'),
  ('neigh-4-2-1', 'dist-4-2', 'Çarşı')
ON CONFLICT (id) DO NOTHING;

-- Insert sample admin user
INSERT INTO users (id, email, password_hash, name, phone_number, company_name, avatar, is_admin, status) VALUES 
  ('admin-1', 'admin@webyasoft.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Sistem Yöneticisi', '(312) 123-4567', 'Webyasoft', 'https://randomuser.me/api/portraits/men/50.jpg', true, 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- Insert sample regular users
INSERT INTO users (id, email, password_hash, name, phone_number, company_name, avatar, is_admin, status) VALUES 
  ('user-1', 'ahmet@emlak.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Ahmet Yılmaz', '(555) 123-4567', 'Yılmaz Emlak', 'https://randomuser.me/api/portraits/men/1.jpg', false, 'ACTIVE'),
  ('user-2', 'ayse@emlak.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Ayşe Demir', '(555) 234-5678', 'Demir Gayrimenkul', 'https://randomuser.me/api/portraits/women/1.jpg', false, 'ACTIVE'),
  ('user-3', 'mehmet@emlak.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Mehmet Kaya', '(555) 345-6789', 'Kaya Emlak', 'https://randomuser.me/api/portraits/men/2.jpg', false, 'ACTIVE'),
  ('user-4', 'zeynep@emlak.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Zeynep Yıldız', '(555) 456-7890', 'Yıldız Gayrimenkul', 'https://randomuser.me/api/portraits/women/2.jpg', false, 'ACTIVE'),
  ('user-5', 'ali@emlak.com', '$2b$10$rGKqDxhCfmCvkXhd8yJ9/.123456789', 'Ali Öztürk', '(555) 567-8901', 'Öztürk Emlak', 'https://randomuser.me/api/portraits/men/3.jpg', false, 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- Insert sample properties
INSERT INTO properties (id, listing_number, title, description, price, property_type, sale_type, residential_type, building_age, room_count, images, address, city, district, neighborhood, coordinates, size, agent_id, commission_type, commission_fee, status) VALUES 
  ('prop-1', 1, 'Girne''de 3+1 Daire', 'Merkezi konumda, yeni bina.', 1850000, 'KONUT', 'NORMAL', 'DAIRE', 2, '3+1', '["https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg"]', 'Girne Mahallesi, 1023. Sokak No:15', 'Adıyaman', 'Kahta', 'Girne', '{"lat": 37.7855, "lng": 38.6242}', 145, 'user-1', '50', 95000, 'ACTIVE'),
  ('prop-2', 2, 'Bayraktar''da Villa', 'Müstakil bahçeli, havuzlu villa.', 4500000, 'KONUT', 'NORMAL', 'VILLA', 1, '5+2', '["https://images.pexels.com/photos/1438832/pexels-photo-1438832.jpeg"]', 'Bayraktar Mahallesi, 2045. Sokak No:8', 'Adıyaman', 'Kahta', 'Bayraktar', '{"lat": 37.7865, "lng": 38.6252}', 320, 'user-2', 'EQUAL_SPLIT', null, 'ACTIVE'),
  ('prop-3', 3, 'Çobanlı Arsa', 'İmarlı arsa.', 2200000, 'ARSA', 'TAKAS', null, null, null, '["https://images.pexels.com/photos/280221/pexels-photo-280221.jpeg"]', 'Çobanlı Mahallesi, 3012. Sokak', 'Adıyaman', 'Kahta', 'Çobanlı', '{"lat": 37.7875, "lng": 38.6262}', 500, 'user-3', '60', null, 'ACTIVE'),
  ('prop-4', 4, 'Cumhuriyet İş Yeri', 'İşlek cadde üzerinde dükkan.', 3800000, 'IS_YERI', 'ACIK_ARTIRMA', null, null, null, '["https://images.pexels.com/photos/264507/pexels-photo-264507.jpeg"]', 'Cumhuriyet Mahallesi, Atatürk Caddesi No:45', 'Adıyaman', 'Kahta', 'Cumhuriyet', '{"lat": 37.7885, "lng": 38.6272}', 180, 'user-1', '70', null, 'ACTIVE'),
  ('prop-5', 5, 'Karşıyaka''da Paylı Satılık Plaza', 'Modern plaza, 10 katlı, her katta 4 ofis.', 15000000, 'IS_YERI', 'PAYLI', null, null, null, '["https://images.pexels.com/photos/373912/pexels-photo-373912.jpeg"]', 'Karşıyaka Mahallesi, İnönü Caddesi No:78', 'Adıyaman', 'Kahta', 'Karşıyaka', '{"lat": 37.7895, "lng": 38.6282}', 2000, 'user-2', '80', null, 'ACTIVE')
ON CONFLICT (listing_number) DO NOTHING;

-- Update properties with special sale details
UPDATE properties SET 
  auction_details = '{"startDate": "2024-01-15T00:00:00Z", "endDate": "2024-01-22T23:59:59Z", "startingBid": 3800000, "currentBid": 3900000, "minBidIncrement": 50000}'
WHERE id = 'prop-4';

UPDATE properties SET 
  shared_sale_details = '{"totalShares": 10, "pricePerShare": 1500000, "soldShares": 3, "participants": []}'
WHERE id = 'prop-5';

UPDATE properties SET 
  exchange_requirements = '{"propertyTypes": ["KONUT"], "cashPercentage": 30, "exchangePercentage": 70}'
WHERE id = 'prop-3';

-- Insert sample property requests
INSERT INTO property_requests (id, agent_id, property_type, min_price, max_price, city, district, size_min, size_max, rooms_min, rooms_max, description) VALUES 
  ('req-1', 'user-2', 'KONUT', 2000000, 3500000, 'Adıyaman', 'Kahta', 120, 180, 3, 4, '3+1 daire aranıyor.'),
  ('req-2', 'user-3', 'ARSA', 1500000, 4000000, 'Adıyaman', 'Kahta', 500, null, null, null, 'İmarlı arsa aranıyor.'),
  ('req-3', 'user-4', 'IS_YERI', 5000000, null, 'Ankara', 'Çankaya', 200, null, null, null, 'İşlek caddede dükkan veya ofis aranıyor.')
ON CONFLICT (id) DO NOTHING;

-- Insert sample price estimations
INSERT INTO price_estimations (id, agent_id, property_type, address, coordinates, initial_price, property_details, status) VALUES 
  ('est-1', 'user-1', 'KONUT', 'Girne, Kahta, Adıyaman', '{"lat": 37.7855, "lng": 38.6242}', 3500000, '{"size": 160, "roomCount": "3+1", "buildingAge": 3}', 'OPEN'),
  ('est-2', 'user-2', 'IS_YERI', 'Cumhuriyet, Kahta, Adıyaman', '{"lat": 37.7885, "lng": 38.6272}', 8000000, '{"size": 250, "commercialType": "DUKKAN"}', 'OPEN')
ON CONFLICT (id) DO NOTHING;

-- Insert sample estimation responses
INSERT INTO estimation_responses (id, estimation_id, agent_id, price, comment) VALUES 
  ('est-resp-1', 'est-1', 'user-2', 3750000, 'Bölgedeki benzer dairelerin fiyatları bu civarda.'),
  ('est-resp-2', 'est-1', 'user-3', 3600000, 'Konum ve özelliklere göre makul bir fiyat.'),
  ('est-resp-3', 'est-2', 'user-4', 8500000, 'İşlek caddede, yüksek cirolu işletmelerin olduğu lokasyon.')
ON CONFLICT (id) DO NOTHING;

-- Insert sample sale notifications
INSERT INTO sale_notifications (id, agent_id, property_type, address, coordinates, price, size, rooms, description, sale_date) VALUES 
  ('sale-1', 'user-1', 'KONUT', 'Girne, Kahta, Adıyaman', '{"lat": 37.7855, "lng": 38.6242}', 4200000, 145, 3, '3+1, yüksek katta, açık manzaralı daire satıldı.', '2024-03-15T14:00:00Z'),
  ('sale-2', 'user-2', 'IS_YERI', 'Cumhuriyet, Kahta, Adıyaman', '{"lat": 37.7885, "lng": 38.6272}', 12000000, 350, null, 'İşlek caddede, köşe konumda dükkan satıldı.', '2024-03-14T11:30:00Z'),
  ('sale-3', 'user-3', 'ARSA', 'Bodrum, Muğla', '{"lat": 37.0344, "lng": 27.4305}', 7500000, 800, null, 'Deniz manzaralı, villa imarlı arsa satıldı.', '2024-03-13T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- Insert sample price ratings
INSERT INTO price_ratings (id, property_id, user_id, rating) VALUES 
  ('rating-1', 'prop-1', 'user-2', 'LOW'),
  ('rating-2', 'prop-1', 'user-3', 'LOW'),
  ('rating-3', 'prop-2', 'user-1', 'NORMAL'),
  ('rating-4', 'prop-3', 'user-4', 'LOW')
ON CONFLICT (property_id, user_id) DO NOTHING;

-- Insert sample auction bid
INSERT INTO auction_bids (id, property_id, bidder_id, bid_amount, bid_order, message, status) VALUES 
  ('bid-1', 'prop-4', 'user-2', 3950000, 1, 'Bu lokasyon için çok uygun bir fiyat. Hemen karar verebilirim.', 'WINNING')
ON CONFLICT (id) DO NOTHING;

-- Insert sample shared sale offers
INSERT INTO shared_sale_offers (id, property_id, buyer_id, property_owner_id, shares, total_amount, price_per_share, message, status) VALUES 
  ('shared-1', 'prop-5', 'user-3', 'user-2', 2, 3000000, 1500000, 'Bu plaza için 2 pay satın almak istiyorum. Lokasyon çok iyi ve yatırım potansiyeli yüksek.', 'PENDING'),
  ('shared-2', 'prop-5', 'user-4', 'user-2', 1, 1500000, 1500000, 'Tek pay almak istiyorum. Ödeme hazır.', 'COMPLETED')
ON CONFLICT (id) DO NOTHING;

-- Insert sample support tickets
INSERT INTO support_tickets (id, user_id, title, description, category, priority, status) VALUES 
  ('ticket-1', 'user-1', 'İlan yükleme sorunu', 'Yeni ilan eklerken fotoğraf yükleme işlemi başarısız oluyor.', 'TEKNIK', 'YUKSEK', 'DEVAM_EDIYOR'),
  ('ticket-2', 'user-2', 'Komisyon hesaplama hatası', 'Paylı satış ilanlarında komisyon hesaplaması yanlış görünüyor.', 'HATA', 'ORTA', 'COZULDU')
ON CONFLICT (id) DO NOTHING;

-- Insert sample support responses
INSERT INTO support_responses (id, ticket_id, user_id, message, is_admin) VALUES 
  ('resp-1', 'ticket-1', 'admin-1', 'Merhaba, sorununuzu aldık. Fotoğraf formatı ve boyutu hakkında bilgi verebilir misiniz?', true),
  ('resp-2', 'ticket-1', 'user-1', 'JPG formatında 2MB boyutunda fotoğraflar yüklemeye çalışıyorum.', false),
  ('resp-3', 'ticket-2', 'admin-1', 'Sorunu inceledik ve düzelttik. Artık komisyon hesaplaması doğru çalışıyor.', true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample announcements
INSERT INTO announcements (id, title, content, type, priority, is_active, is_pinned, target_audience, created_by, expires_at) VALUES 
  ('ann-1', 'Sistem Bakım Bildirimi', 'Bu Pazar günü saat 02:00-04:00 arası sistem bakımı yapılacaktır. Bu süre zarfında sisteme erişim sağlanamayacaktır.', 'WARNING', 'HIGH', true, true, 'ALL', 'admin-1', '2024-01-21T23:59:59Z'),
  ('ann-2', 'Yeni Özellik: Rayiç Oylaması', 'Artık emlak ilanlarında fiyat değerlendirmesi yapabilirsiniz! Her ilan için "Değerinde" veya "Yüksek" oyunu kullanarak piyasa analizi yapabilirsiniz.', 'SUCCESS', 'MEDIUM', true, false, 'ALL', 'admin-1', null),
  ('ann-3', 'Acil: Güvenlik Güncellemesi', 'Tüm kullanıcıların şifrelerini değiştirmesi önerilmektedir. Güvenlik nedeniyle bu işlemi en kısa sürede yapınız.', 'URGENT', 'CRITICAL', true, true, 'ALL', 'admin-1', '2024-01-19T23:59:59Z')
ON CONFLICT (id) DO NOTHING;

-- Insert sample pages
INSERT INTO pages (id, title, slug, content, category, is_active, order_index) VALUES 
  ('page-1', 'Hakkımızda', 'hakkimizda', '<h2>Webyasoft - Emlak Piyasa Yazılımı</h2><p>2024 yılında kurulan Webyasoft, emlak sektörüne yönelik modern ve kullanıcı dostu yazılım çözümleri geliştiren bir teknoloji şirketidir.</p><h3>Misyonumuz</h3><p>Emlak profesyonellerinin işlerini daha verimli yapabilmeleri için teknolojik altyapı sağlamak ve sektörde dijital dönüşümü desteklemektir.</p>', 'KURUMSAL', true, 1),
  ('page-2', 'İletişim', 'iletisim', '<h2>İletişim Bilgileri</h2><h3>Genel Merkez</h3><p><strong>Adres:</strong> Teknoloji Geliştirme Bölgesi, İnovasyon Caddesi No:123<br>Çankaya/Ankara<br><br><strong>Telefon:</strong> +90 312 123 45 67<br><strong>E-posta:</strong> info@webyasoft.com</p>', 'KURUMSAL', true, 2),
  ('page-3', 'Gizlilik Politikası', 'gizlilik-politikasi', '<h2>Gizlilik Politikası</h2><p>Platformumuzda kişisel verilerinizin güvenliği en önemli önceliğimizdir.</p><h3>1. Veri Toplama</h3><p>Platformumuzda aşağıdaki kişisel verilerinizi topluyoruz: Ad, soyad ve iletişim bilgileri, E-posta adresi ve telefon numarası, Firma bilgileri, Platform kullanım verileri</p>', 'GUVENLIK', true, 1),
  ('page-4', 'Platform Kullanım Kılavuzu', 'kullanim-kilavuzu', '<h2>Platform Kullanım Kılavuzu</h2><h3>1. Hesap Oluşturma</h3><p>Platforma kayıt olmak için ana sayfada "Kayıt Ol" butonuna tıklayın, gerekli bilgileri doldurun ve e-posta doğrulamasını tamamlayın.</p><h3>2. İlan Ekleme</h3><p>Yeni ilan eklemek için "Emlak Havuzu" menüsüne gidin, "Yeni İlan Ekle" butonuna tıklayın ve mülk bilgilerini detaylı olarak doldurun.</p>', 'REHBER', true, 1)
ON CONFLICT (slug) DO NOTHING;

-- Create sequence for listing numbers
CREATE SEQUENCE IF NOT EXISTS listing_number_seq START 6;

-- Create function to auto-assign listing numbers
CREATE OR REPLACE FUNCTION assign_listing_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.listing_number IS NULL THEN
    NEW.listing_number := nextval('listing_number_seq');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-assigning listing numbers
DROP TRIGGER IF EXISTS assign_listing_number_trigger ON properties;
CREATE TRIGGER assign_listing_number_trigger
  BEFORE INSERT ON properties
  FOR EACH ROW
  EXECUTE FUNCTION assign_listing_number();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updating timestamps
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_properties_updated_at ON properties;
CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_support_tickets_updated_at ON support_tickets;
CREATE TRIGGER update_support_tickets_updated_at
  BEFORE UPDATE ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_announcements_updated_at ON announcements;
CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON announcements
  FOR EACH ROW
  EXECUTE FUNCTION update_announcements_updated_at_column();

DROP TRIGGER IF EXISTS update_pages_updated_at ON pages;
CREATE TRIGGER update_pages_updated_at
  BEFORE UPDATE ON pages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exchange_offers_updated_at ON exchange_offers;
CREATE TRIGGER update_exchange_offers_updated_at
  BEFORE UPDATE ON exchange_offers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_shared_sale_offers_updated_at ON shared_sale_offers;
CREATE TRIGGER update_shared_sale_offers_updated_at
  BEFORE UPDATE ON shared_sale_offers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();