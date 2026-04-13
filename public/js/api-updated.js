/**
 * Supabase REST API Client
 * Handles all database operations with proper authentication and error handling
 */

class SupabaseClient {
  constructor() {
    this.supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    this.supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    this.baseUrl = `${this.supabaseUrl}/rest/v1`;
  }

  /**
   * Generic request handler
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint (e.g., /partners)
   * @param {object} body - Request body
   * @param {string} token - JWT token for authentication
   * @returns {Promise<{data, error}>}
   */
  async request(method, endpoint, body = null, token = null) {
    const headers = {
      'Content-Type': 'application/json',
      'apikey': this.supabaseKey,
      'Prefer': 'return=representation',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };

    if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, options);

      if (!response.ok) {
        const error = await response.json();
        return {
          data: null,
          error: error.message || `HTTP ${response.status}`,
          status: response.status,
        };
      }

      const data = await response.json();
      return { data, error: null, status: response.status };
    } catch (error) {
      return {
        data: null,
        error: error.message || 'Network error',
        status: 0,
      };
    }
  }

  /**
   * LEAD CAPTURE (Landing Page)
   * @param {object} leadData - { email, company, phone, whatsapp_opt_in }
   * @param {string} webhookUrl - Zapier webhook URL (from env)
   * @returns {Promise<{data, error}>}
   */
  async createLead(leadData, webhookUrl) {
    // Save to database
    const { data, error } = await this.request('POST', '/leads', {
      email: leadData.email,
      company: leadData.company,
      phone: leadData.phone,
      whatsapp_opt_in: leadData.whatsapp_opt_in || false,
      status: 'new',
    });

    if (error) {
      return { data: null, error };
    }

    // Trigger Zapier webhook if WhatsApp opted in
    if (leadData.whatsapp_opt_in && webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: leadData.email,
            company: leadData.company,
            phone: leadData.phone,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (webhookError) {
        console.warn('Webhook trigger failed:', webhookError);
      }
    }

    return { data, error: null };
  }

  /**
   * PARTNER OPERATIONS
   */

  async getPartner(partnerId, token) {
    return this.request(
      'GET',
      `/partners?id=eq.${partnerId}&select=*`,
      null,
      token
    );
  }

  async getPartnerByEmail(email, token) {
    return this.request(
      'GET',
      `/partners?email=eq.${encodeURIComponent(email)}&select=*`,
      null,
      token
    );
  }

  async updatePartnerProfile(partnerId, profileData, token) {
    return this.request(
      'PATCH',
      `/partners?id=eq.${partnerId}`,
      profileData,
      token
    );
  }

  async getAllPartners(token) {
    return this.request('GET', '/partners?select=*', null, token);
  }

  /**
   * CLIENT OPERATIONS
   */

  async getPartnerClients(partnerId, token) {
    return this.request(
      'GET',
      `/clients?partner_id=eq.${partnerId}&select=*&order=created_at.desc`,
      null,
      token
    );
  }

  async getClient(clientId, token) {
    return this.request(
      'GET',
      `/clients?id=eq.${clientId}&select=*`,
      null,
      token
    );
  }

  async createClient(clientData, token) {
    return this.request('POST', '/clients', clientData, token);
  }

  async updateClient(clientId, clientData, token) {
    return this.request(
      'PATCH',
      `/clients?id=eq.${clientId}`,
      clientData,
      token
    );
  }

  async deleteClient(clientId, token) {
    return this.request(
      'DELETE',
      `/clients?id=eq.${clientId}`,
      null,
      token
    );
  }

  /**
   * COMMISSION OPERATIONS
   */

  async getPartnerCommissions(partnerId, token) {
    return this.request(
      'GET',
      `/commissions?partner_id=eq.${partnerId}&select=*&order=month.desc`,
      null,
      token
    );
  }

  async getCommissionDetails(clientId, token) {
    return this.request(
      'GET',
      `/commissions?client_id=eq.${clientId}&select=*&order=month.desc`,
      null,
      token
    );
  }

  async createCommission(commissionData, token) {
    return this.request('POST', '/commissions', commissionData, token);
  }

  async updateCommission(commissionId, commissionData, token) {
    return this.request(
      'PATCH',
      `/commissions?id=eq.${commissionId}`,
      commissionData,
      token
    );
  }

  /**
   * GAMIFICATION OPERATIONS
   */

  async getLeaderboard(token) {
    return this.request(
      'GET',
      `/gamification?select=*&order=rank.asc`,
      null,
      token
    );
  }

  async getPartnerRanking(partnerId, token) {
    return this.request(
      'GET',
      `/gamification?partner_id=eq.${partnerId}&select=*`,
      null,
      token
    );
  }

  async updateLeaderboard(partnerId, rankingData, token) {
    return this.request(
      'PATCH',
      `/gamification?partner_id=eq.${partnerId}`,
      rankingData,
      token
    );
  }

  /**
   * LICENSE ACTIVATION
   */

  async submitActivationRequest(activationData, token) {
    // Creates a new client record with activation metadata
    const clientData = {
      partner_id: activationData.partner_id,
      name: activationData.client_name,
      email: activationData.client_email,
      plan: activationData.plan,
      city: activationData.city,
      activation_date: activationData.activation_date,
      contract_end: activationData.contract_end,
      status: 'pending_activation',
      commission_monthly: 0,
    };

    return this.createClient(clientData, token);
  }

  /**
   * UTILITY FUNCTIONS
   */

  /**
   * Get authorization token from localStorage
   * @returns {string|null}
   */
  static getAuthToken() {
    return localStorage.getItem('sb-auth-token');
  }

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  static isAuthenticated() {
    const token = localStorage.getItem('sb-auth-token');
    return !!token;
  }

  /**
   * Helper: Format date for database (YYYY-MM-DD)
   * @param {Date|string} date
   * @returns {string}
   */
  static formatDate(date) {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  /**
   * Helper: Parse error response
   * @param {object} error
   * @returns {string}
   */
  static parseError(error) {
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    if (error.error_description) return error.error_description;
    if (Array.isArray(error) && error[0]) return error[0].message || 'Unknown error';
    return 'An error occurred';
  }
}

// Export for use in other scripts
window.SupabaseClient = SupabaseClient;
export default SupabaseClient;
