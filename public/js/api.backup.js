/**
 * Cosmic Reviews 2 - API Client
 * Handles all communication with Supabase and backend
 */

class SupabaseClient {
    constructor(supabaseUrl, anonKey) {
        this.supabaseUrl = supabaseUrl;
        this.anonKey = anonKey;
    }

    /**
     * Make authenticated request to Supabase
     */
    async request(method, endpoint, body = null, token = null) {
        const url = `${this.supabaseUrl}/rest/v1${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            'apikey': this.anonKey,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const options = {
            method,
            headers,
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'API request failed');
            }

            // Handle empty responses
            const text = await response.text();
            return text ? JSON.parse(text) : null;
        } catch (error) {
            console.error('API error:', error);
            throw error;
        }
    }

    /**
     * Create lead/prospect
     */
    async createLead(leadData, webhookUrl) {
        try {
            // Submit to Supabase (create leads table entry)
            const response = await this.request('POST', '/leads', leadData);

            // Trigger Zapier webhook for WhatsApp if enabled
            if (leadData.whatsapp && webhookUrl) {
                fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(leadData),
                }).catch(e => console.log('Webhook triggered'));
            }

            return response;
        } catch (error) {
            console.error('Create lead error:', error);
            throw error;
        }
    }

    /**
     * Get partner by ID
     */
    async getPartner(partnerId, token) {
        return this.request('GET', `/partners?id=eq.${partnerId}`, null, token);
    }

    /**
     * Get partner's clients
     */
    async getPartnerClients(partnerId, token) {
        return this.request('GET', `/clients?partner_id=eq.${partnerId}`, null, token);
    }

    /**
     * Get partner's commissions
     */
    async getPartnerCommissions(partnerId, token) {
        return this.request('GET', `/commissions?partner_id=eq.${partnerId}`, null, token);
    }

    /**
     * Get gamification/leaderboard data
     */
    async getLeaderboard(token) {
        return this.request('GET', '/gamification?order=rank.asc', null, token);
    }

    /**
     * Create new client for partner
     */
    async createClient(clientData, token) {
        return this.request('POST', '/clients', clientData, token);
    }

    /**
     * Update client
     */
    async updateClient(clientId, clientData, token) {
        return this.request('PATCH', `/clients?id=eq.${clientId}`, clientData, token);
    }

    /**
     * Get commission details
     */
    async getCommissionDetails(clientId, token) {
        return this.request('GET', `/commissions?client_id=eq.${clientId}`, null, token);
    }

    /**
     * Update partner profile
     */
    async updatePartnerProfile(partnerId, profileData, token) {
        return this.request('PATCH', `/partners?id=eq.${partnerId}`, profileData, token);
    }

    /**
     * Get all partners (for directory)
     */
    async getAllPartners(token) {
        return this.request('GET', '/partners?select=id,name,city,company,tier', null, token);
    }

    /**
     * Submit activation request for new client
     */
    async submitActivationRequest(activationData, token) {
        return this.request('POST', '/activation_requests', activationData, token);
    }
}

// Initialize Supabase client
const supabaseClient = new SupabaseClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
);

/**
 * Helper: Get auth token from session
 */
function getAuthToken() {
    return authManager?.getToken() || localStorage.getItem('cosmic_auth_token');
}

/**
 * Helper: Make authenticated API call
 */
async function apiCall(method, endpoint, body = null) {
    const token = getAuthToken();
    return supabaseClient.request(method, endpoint, body, token);
}