/**
 * Pure Supabase Client Integration Module
 * Supports 100% of all website property attributes & Top Picks CRUD operations.
 */

const DEFAULT_SUPABASE_URL = 'https://ppxqyblmtmluuqxhrihg.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBweHF5YmxtdG1sdXVxeGhyaWhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUyMzY0NjYsImV4cCI6MjEwMDgxMjQ2Nn0.6RAwhkxol9c0opxMu1HG8ssCSbLmPaQMyIGd6Jryl9M';

function getSupabaseConfig() {
    return {
        url: localStorage.getItem('housing_supabase_url') || DEFAULT_SUPABASE_URL,
        key: localStorage.getItem('housing_supabase_key') || DEFAULT_SUPABASE_ANON_KEY
    };
}

function isSupabaseConfigured() {
    const { url, key } = getSupabaseConfig();
    return url && key && !url.includes('YOUR_SUPABASE_PROJECT') && !key.includes('YOUR_SUPABASE_ANON_KEY');
}

let supabaseInstance = null;

function getSupabaseInstance() {
    if (supabaseInstance) return supabaseInstance;
    
    const { url, key } = getSupabaseConfig();
    if (window.supabase && isSupabaseConfigured()) {
        try {
            supabaseInstance = window.supabase.createClient(url, key);
            return supabaseInstance;
        } catch (e) {
            console.error('Error initializing Supabase client:', e);
        }
    }
    return null;
}

// ------------------------------------------------------------
// PROPERTIES SERVICE METHODS
// ------------------------------------------------------------

async function fetchPropertiesService(filters = {}) {
    const sb = getSupabaseInstance();
    if (!sb) return [];

    try {
        let query = sb.from('properties').select('*');
        if (filters.city && filters.city !== 'All') {
            query = query.ilike('city', `%${filters.city.trim()}%`);
        }
        if (filters.category && filters.category !== 'All') {
            query = query.eq('category', filters.category);
        }
        if (filters.is_top_pick) {
            query = query.eq('is_top_pick', true);
        }
        if (filters.is_recommended) {
            query = query.eq('is_recommended', true);
        }
        if (filters.is_high_demand) {
            query = query.eq('is_high_demand', true);
        }
        
        const { data, error } = await query;
        if (error) return [];
        return data || [];
    } catch (e) {
        return [];
    }
}

async function fetchPropertyByIdService(id) {
    const sb = getSupabaseInstance();
    if (!sb) return null;

    try {
        const { data, error } = await sb.from('properties').select('*').eq('id', String(id)).single();
        if (error) return null;
        return data;
    } catch (e) {
        return null;
    }
}

async function savePropertyService(propData) {
    const sb = getSupabaseInstance();
    if (!sb) {
        alert('Supabase client is not connected!');
        return { success: false };
    }

    const isEdit = !!propData.id;
    const propId = isEdit ? String(propData.id) : String(Date.now());
    
    const payload = {
        id: propId,
        title: propData.title,
        description: propData.description || '',
        location: propData.location,
        city: propData.city || 'Bengaluru',
        locality: propData.locality || '',
        distance: propData.distance || '1.8 km away',
        rent: propData.rent,
        deposit: propData.deposit || '₹50,000',
        maint: propData.maint || '₹1,000',
        area: propData.area || '1,000 sq.ft',
        carpet: propData.carpet || '850 sq.ft',
        furnishing: propData.furnishing || 'Semi-furnished',
        property_type: propData.property_type || 'Apartment',
        category: propData.category || 'Residential Properties',
        beds: propData.beds || '2 Bedrooms',
        baths: propData.baths || '2 Bathrooms',

        balconies: propData.balconies || '1 Balcony',
        floor_number: propData.floor_number || '3rd Floor',
        facing_direction: propData.facing_direction || 'East Facing',
        parking_type: propData.parking_type || 'Covered Car Parking',
        tenant_preference: propData.tenant_preference || 'Family or Bachelors',

        // New Launch Specific Fields
        possession_date: propData.possession_date || null,
        rera_id: propData.rera_id || null,
        total_units: propData.total_units || null,
        unit_configs: propData.unit_configs || null,
        construction_status: propData.construction_status || 'Under Construction',

        // Commercial Specific Fields
        commercial_type: propData.commercial_type || null,
        lease_term: propData.lease_term || null,
        pantry_available: !!propData.pantry_available,

        // Plots / Lands Specific Fields
        plot_dimensions: propData.plot_dimensions || null,
        boundary_wall: !!propData.boundary_wall,
        road_width: propData.road_width || null,
        approval_type: propData.approval_type || 'CMDA & RERA Approved',

        furnishing_items: typeof propData.furnishing_items === 'string' ? propData.furnishing_items.split(',').map(s=>s.trim()) : (propData.furnishing_items || []),

        near_metro: propData.near_metro || '',
        near_techpark: propData.near_techpark || '',
        near_school: propData.near_school || '',
        near_hospital: propData.near_hospital || '',

        photos: typeof propData.photos === 'string' ? JSON.parse(propData.photos) : (propData.photos || ['images/modern-2.png']),
        floor_plan_img: propData.floor_plan_img || 'images/hero-bg.jpg',
        virtual_tour_url: propData.virtual_tour_url || '',
        amenities: typeof propData.amenities === 'string' ? propData.amenities.split(',').map(s=>s.trim()) : (propData.amenities || ['Parking']),

        owner_name: propData.owner_name || 'Admin',
        owner_type: propData.owner_type || 'Verified Owner',
        owner_phone: propData.owner_phone || '+91 99000 00000',
        owner_whatsapp: propData.owner_whatsapp || '',
        owner_email: propData.owner_email || '',
        agent_company: propData.agent_company || '',

        status: propData.status || 'Ready to Move',
        is_new_launch: !!propData.is_new_launch,
        is_recommended: !!propData.is_recommended,
        is_high_demand: !!propData.is_high_demand,
        is_top_pick: !!propData.is_top_pick
    };

    try {
        let res;
        if (isEdit) {
            res = await sb.from('properties').update(payload).eq('id', propId).select();
        } else {
            res = await sb.from('properties').insert([payload]).select();
        }
        if (res.error) return { success: false, error: res.error.message };
        return { success: true, data: res.data[0] };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function deletePropertyService(id) {
    const sb = getSupabaseInstance();
    if (!sb) return false;

    try {
        const { error } = await sb.from('properties').delete().eq('id', String(id));
        return !error;
    } catch (e) {
        return false;
    }
}

// ------------------------------------------------------------
// DEDICATED TOP PICKS TABLE CRUD SERVICES
// ------------------------------------------------------------

async function fetchTopPicksService(city = 'Bengaluru') {
    const sb = getSupabaseInstance();
    if (!sb) return [];

    try {
        let query = sb.from('top_picks').select('*');
        if (city && city !== 'All') {
            query = query.ilike('city', `%${city.trim()}%`);
        }
        query = query.order('pick_number', { ascending: true });

        const { data, error } = await query;
        if (error) return [];
        return data || [];
    } catch (e) {
        return [];
    }
}

async function saveTopPickService(topPickData) {
    const sb = getSupabaseInstance();
    if (!sb) return { success: false };

    const isEdit = !!topPickData.id;
    const payload = {
        pick_number: parseInt(topPickData.pick_number || 1),
        city: topPickData.city || 'Bengaluru',
        brand_name: topPickData.brand_name,
        brand_logo: topPickData.brand_logo || 'images/brand-1.avif',
        title: topPickData.title,
        location: topPickData.location,
        price: topPickData.price,
        property_type: topPickData.property_type || 'Apartment',
        image_url: topPickData.image_url || 'images/top-pick-1.png',
        property_id: topPickData.property_id || null
    };

    try {
        let res;
        if (isEdit) {
            res = await sb.from('top_picks').update(payload).eq('id', topPickData.id).select();
        } else {
            res = await sb.from('top_picks').insert([payload]).select();
        }
        if (res.error) return { success: false, error: res.error.message };
        return { success: true, data: res.data[0] };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function deleteTopPickService(id) {
    const sb = getSupabaseInstance();
    if (!sb) return false;

    try {
        const { error } = await sb.from('top_picks').delete().eq('id', id);
        return !error;
    } catch (e) {
        return false;
    }
}

// ------------------------------------------------------------
// SCHEDULED VISITS & CONTACT INQUIRIES
// ------------------------------------------------------------

async function submitScheduledVisitService(visitData) {
    const sb = getSupabaseInstance();
    if (!sb) return { success: false, error: 'Unconfigured' };

    try {
        const payload = {
            property_id: String(visitData.property_id || ''),
            property_title: visitData.property_title || '',
            client_name: visitData.client_name,
            client_phone: visitData.client_phone,
            client_email: visitData.client_email || '',
            visit_date: visitData.visit_date,
            visit_time: visitData.visit_time,
            notes: visitData.notes || '',
            agent_name: visitData.agent_name || null,
            agent_role: visitData.agent_role || null,
            status: 'pending',
            created_at: new Date().toISOString()
        };

        const { data, error } = await sb.from('scheduled_visits').insert([payload]).select();
        if (error) return { success: false, error: error.message };
        return { success: true, data: data[0] };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function fetchScheduledVisitsService() {
    const sb = getSupabaseInstance();
    if (!sb) return [];

    try {
        const { data, error } = await sb.from('scheduled_visits').select('*').order('created_at', { ascending: false });
        if (error) return [];
        return data || [];
    } catch (e) {
        return [];
    }
}

async function updateVisitStatusService(id, status) {
    const sb = getSupabaseInstance();
    if (!sb) return false;

    try {
        const { error } = await sb.from('scheduled_visits').update({ status }).eq('id', id);
        return !error;
    } catch (e) {
        return false;
    }
}

async function submitContactInquiryService(inquiryData) {
    const sb = getSupabaseInstance();
    if (!sb) return { success: false, error: 'Unconfigured' };

    try {
        const payload = {
            full_name: inquiryData.full_name,
            phone: inquiryData.phone,
            email: inquiryData.email || '',
            home_loan_interest: !!inquiryData.home_loan_interest,
            brand_name: inquiryData.brand_name || '',
            project_title: inquiryData.project_title || '',
            location: inquiryData.location || '',
            price: inquiryData.price || '',
            status: 'new',
            created_at: new Date().toISOString()
        };

        const { data, error } = await sb.from('contact_inquiries').insert([payload]).select();
        if (error) return { success: false, error: error.message };
        return { success: true, data: data[0] };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function fetchContactInquiriesService() {
    const sb = getSupabaseInstance();
    if (!sb) return [];

    try {
        const { data, error } = await sb.from('contact_inquiries').select('*').order('created_at', { ascending: false });
        if (error) return [];
        return data || [];
    } catch (e) {
        return [];
    }
}

async function fetchCityLocalitiesService() {
    const sb = getSupabaseInstance();
    if (!sb) return {};

    try {
        const { data, error } = await sb.from('city_localities').select('city, locality').eq('status', 'active');
        if (error) return {};
        
        // Group localities by city
        const cityLocs = {};
        data.forEach(item => {
            if (!cityLocs[item.city]) {
                cityLocs[item.city] = [];
            }
            cityLocs[item.city].push(item.locality);
        });
        
        // Sort localities alphabetically
        Object.keys(cityLocs).forEach(city => {
            cityLocs[city].sort();
        });
        
        return cityLocs;
    } catch (e) {
        return {};
    }
}

async function fetchAdminCityLocalitiesService() {
    const sb = getSupabaseInstance();
    if (!sb) return [];

    try {
        const { data, error } = await sb.from('city_localities').select('*').limit(1000).order('id', { ascending: true });
        if (error) return [];
        return data || [];
    } catch (e) {
        return [];
    }
}

window.HousingSupabase = {
    getConfig: getSupabaseConfig,
    setConfig: function(url, key) {
        localStorage.setItem('housing_supabase_url', url);
        localStorage.setItem('housing_supabase_key', key);
        supabaseInstance = null;
    },
    isConfigured: isSupabaseConfigured,
    getProperties: fetchPropertiesService,
    getPropertyById: fetchPropertyByIdService,
    saveProperty: savePropertyService,
    deleteProperty: deletePropertyService,
    getTopPicks: fetchTopPicksService,
    saveTopPick: saveTopPickService,
    deleteTopPick: deleteTopPickService,
    submitScheduledVisit: submitScheduledVisitService,
    getScheduledVisits: fetchScheduledVisitsService,
    updateVisitStatus: updateVisitStatusService,
    submitContactInquiry: submitContactInquiryService,
    getContactInquiries: fetchContactInquiriesService,
    getCityLocalities: fetchCityLocalitiesService,
    getAdminCityLocalities: fetchAdminCityLocalitiesService
};
