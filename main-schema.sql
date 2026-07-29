-- ============================================================
-- MAIN SCHEMA FILE
-- Contains schemas for:
-- 1. city_localities
-- 2. contact_inquiries
-- 3. scheduled_visits
-- 4. properties
-- 5. top_picks
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- 1. CITY LOCALITIES SCHEMA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.city_localities (
    id SERIAL PRIMARY KEY,
    city TEXT NOT NULL,
    locality TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(city, locality)
);

ALTER TABLE public.city_localities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read City Localities" ON public.city_localities FOR SELECT USING (true);
CREATE POLICY "Public Insert City Localities" ON public.city_localities FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update City Localities" ON public.city_localities FOR UPDATE USING (true);
CREATE POLICY "Public Delete City Localities" ON public.city_localities FOR DELETE USING (true);

-- ------------------------------------------------------------
-- 2. CONTACT INQUIRIES SCHEMA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    home_loan_interest BOOLEAN DEFAULT FALSE,
    brand_name TEXT,
    project_title TEXT,
    location TEXT,
    price TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Insert Contact Inquiries" ON public.contact_inquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Read Contact Inquiries" ON public.contact_inquiries FOR SELECT USING (true);

-- ------------------------------------------------------------
-- 3. SCHEDULED VISITS SCHEMA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.scheduled_visits (
    id SERIAL PRIMARY KEY,
    property_id TEXT NOT NULL,
    property_title TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    client_email TEXT,
    visit_date DATE NOT NULL,
    visit_time TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    agent_name TEXT,
    agent_role TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.scheduled_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Scheduled Visits" ON public.scheduled_visits FOR SELECT USING (true);
CREATE POLICY "Public Insert Scheduled Visits" ON public.scheduled_visits FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Scheduled Visits" ON public.scheduled_visits FOR UPDATE USING (true);
CREATE POLICY "Public Delete Scheduled Visits" ON public.scheduled_visits FOR DELETE USING (true);

-- ------------------------------------------------------------
-- 4. PROPERTIES SCHEMA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.properties (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT NOT NULL,
    city TEXT NOT NULL,
    locality TEXT NOT NULL,
    distance TEXT,
    rent TEXT NOT NULL,
    deposit TEXT NOT NULL,
    maint TEXT DEFAULT '0',
    area TEXT NOT NULL,
    carpet TEXT,
    furnishing TEXT NOT NULL DEFAULT 'Un-furnished',
    property_type TEXT NOT NULL DEFAULT 'Apartment',
    category TEXT DEFAULT 'Residential Properties',
    beds TEXT NOT NULL,
    baths TEXT NOT NULL,
    balconies TEXT DEFAULT '1 Balcony',
    floor_number TEXT DEFAULT '3rd of 8 Floors',
    facing_direction TEXT DEFAULT 'East Facing',
    parking_type TEXT DEFAULT 'Covered Car Parking',
    tenant_preference TEXT DEFAULT 'Family or Bachelors',
    
    -- NEW LAUNCH SPECIFIC FIELDS
    possession_date TEXT,
    rera_id TEXT,
    total_units TEXT,
    unit_configs TEXT,
    construction_status TEXT DEFAULT 'Under Construction',
    
    -- COMMERCIAL SPECIFIC FIELDS
    commercial_type TEXT,
    lease_term TEXT,
    pantry_available BOOLEAN DEFAULT FALSE,
    
    -- PLOTS / LANDS SPECIFIC FIELDS
    plot_dimensions TEXT,
    boundary_wall BOOLEAN DEFAULT FALSE,
    road_width TEXT,
    approval_type TEXT DEFAULT 'CMDA & RERA Approved',
    corner_plot BOOLEAN DEFAULT FALSE,
    water_electricity BOOLEAN DEFAULT TRUE,
    
    furnishing_items JSONB DEFAULT '[]'::jsonb,
    
    -- PROXIMITY LANDMARKS
    near_metro TEXT,
    near_techpark TEXT,
    near_school TEXT,
    near_hospital TEXT,
    
    -- MEDIA & FLOOR PLAN
    photos JSONB DEFAULT '[]'::jsonb,
    floor_plan_img TEXT,
    virtual_tour_url TEXT,
    amenities JSONB DEFAULT '[]'::jsonb,
    
    -- AGENT & OWNER CONTACT INFO
    owner_name TEXT NOT NULL,
    owner_type TEXT NOT NULL DEFAULT 'Owner',
    owner_phone TEXT NOT NULL,
    owner_whatsapp TEXT,
    owner_email TEXT,
    agent_company TEXT,
    
    -- HOMEPAGE SECTION CHECKBOX FLAGS
    status TEXT NOT NULL DEFAULT 'Immediately',
    is_new_launch BOOLEAN DEFAULT FALSE,
    is_recommended BOOLEAN DEFAULT FALSE,
    is_high_demand BOOLEAN DEFAULT FALSE,
    is_top_pick BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Properties" ON public.properties FOR SELECT USING (true);
CREATE POLICY "Public Write Properties" ON public.properties FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Properties" ON public.properties FOR UPDATE USING (true);
CREATE POLICY "Public Delete Properties" ON public.properties FOR DELETE USING (true);

-- ------------------------------------------------------------
-- 5. TOP PICKS SCHEMA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.top_picks (
    id SERIAL PRIMARY KEY,
    property_id TEXT,
    pick_number INT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Bengaluru',
    brand_name TEXT NOT NULL,
    brand_logo TEXT NOT NULL,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    price TEXT NOT NULL,
    property_type TEXT NOT NULL,
    image_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.top_picks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Top Picks" ON public.top_picks FOR SELECT USING (true);
CREATE POLICY "Public Write Top Picks" ON public.top_picks FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Top Picks" ON public.top_picks FOR UPDATE USING (true);
CREATE POLICY "Public Delete Top Picks" ON public.top_picks FOR DELETE USING (true);
