/**
 * Enhanced AuthManager for Supabase Authentication
 * Handles JWT tokens, session persistence, and partner sign-up/login flows
 */

class AuthManager {
  constructor() {
    this.supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    this.supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    this.sessionKey = 'sb-auth-token';
    this.userKey = 'sb-user-data';
    this.token = null;
    this.user = null;
  }

  /**
   * Initialize authentication state from localStorage
   */
  async init() {
    const storedToken = localStorage.getItem(this.sessionKey);
    const storedUser = localStorage.getItem(this.userKey);

    if (storedToken && storedUser) {
      this.token = storedToken;
      this.user = JSON.parse(storedUser);

      // Verify token is still valid
      const isValid = await this.verifyToken();
      if (!isValid) {
        this.signOut();
        return false;
      }
      return true;
    }
    return false;
  }

  /**
   * Sign up new partner
   * @param {string} email
   * @param {string} password
   * @param {object} partnerData - { name, city, company }
   * @returns {object} - { user, error }
   */
  async signUp(email, password, partnerData) {
    try {
      // Step 1: Create auth user via Supabase Auth API
      const authRes = await fetch(`${this.supabaseUrl}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
        },
        body: JSON.stringify({
          email,
          password,
          user_metadata: { name: partnerData.name },
        }),
      });

      if (!authRes.ok) {
        const error = await authRes.json();
        return { user: null, error: error.message || 'Signup failed' };
      }

      const authData = await authRes.json();
      const userId = authData.user.id;

      // Step 2: Create partner record in database
      const token = authData.session.access_token;
      const partnerRes = await this.apiCall('POST', '/rest/v1/partners', {
        id: userId,
        email,
        name: partnerData.name,
        city: partnerData.city || null,
        company: partnerData.company || null,
        tier: 'Starter',
        commission_rate: 0,
      }, token);

      if (!partnerRes.ok) {
        // Clean up: delete auth user if partner creation fails
        console.error('Partner creation failed:', partnerRes);
        return { user: null, error: 'Could not create partner profile' };
      }

      // Step 3: Store session
      this.setSession({
        user: { id: userId, email },
        session: authData.session,
      });

      return { user: { id: userId, email }, error: null };
    } catch (error) {
      console.error('SignUp error:', error);
      return { user: null, error: error.message };
    }
  }

  /**
   * Sign in existing partner
   * @param {string} email
   * @param {string} password
   * @returns {object} - { user, token, error }
   */
  async signIn(email, password) {
    try {
      const res = await fetch(`${this.supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const error = await res.json();
        return { user: null, token: null, error: error.message || 'Login failed' };
      }

      const data = await res.json();

      // Decode JWT to get user info
      const payload = this.decodeJWT(data.access_token);

      this.setSession({
        user: { id: payload.sub, email: payload.email },
        session: data,
      });

      return {
        user: { id: payload.sub, email: payload.email },
        token: data.access_token,
        error: null,
      };
    } catch (error) {
      console.error('SignIn error:', error);
      return { user: null, token: null, error: error.message };
    }
  }

  /**
   * Set session and persist to localStorage
   * @param {object} data - { user, session }
   */
  setSession(data) {
    this.token = data.session.access_token;
    this.user = data.user;

    localStorage.setItem(this.sessionKey, this.token);
    localStorage.setItem(this.userKey, JSON.stringify(data.user));
  }

  /**
   * Verify token is still valid
   * @returns {boolean}
   */
  async verifyToken() {
    if (!this.token) return false;

    try {
      const res = await fetch(`${this.supabaseUrl}/auth/v1/user`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'apikey': this.supabaseKey,
        },
      });

      return res.ok;
    } catch {
      return false;
    }
  }

  /**
   * Refresh token (if expired)
   * @param {string} refreshToken
   * @returns {boolean}
   */
  async refreshToken(refreshToken) {
    try {
      const res = await fetch(`${this.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) return false;

      const data = await res.json();
      this.setSession({
        user: this.user,
        session: data,
      });

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Sign out and clear session
   */
  signOut() {
    this.token = null;
    this.user = null;
    localStorage.removeItem(this.sessionKey);
    localStorage.removeItem(this.userKey);
  }

  /**
   * Require authentication - redirect to login if not authenticated
   * @param {string} redirectUrl - URL to redirect to if not authenticated
   */
  requireAuth(redirectUrl = '/index.html?tab=login') {
    if (!this.isAuthenticated()) {
      window.location.href = redirectUrl;
      throw new Error('Authentication required');
    }
  }

  /**
   * Getters
   */
  getUser() {
    return this.user;
  }

  getToken() {
    return this.token;
  }

  isAuthenticated() {
    return !!this.token && !!this.user;
  }

  /**
   * Helper: Decode JWT payload
   * @param {string} token
   * @returns {object}
   */
  decodeJWT(token) {
    try {
      const base64 = token.split('.')[1];
      const json = atob(base64);
      return JSON.parse(json);
    } catch {
      return {};
    }
  }

  /**
   * Helper: Generic API call with auth
   * @param {string} method
   * @param {string} endpoint
   * @param {object} body
   * @param {string} token
   * @returns {Response}
   */
  async apiCall(method, endpoint, body = null, token = null) {
    const headers = {
      'Content-Type': 'application/json',
      'apikey': this.supabaseKey,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
      method,
      headers,
    };

    if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
      options.body = JSON.stringify(body);
    }

    return fetch(`${this.supabaseUrl}${endpoint}`, options);
  }
}

// Export for use in other scripts
window.AuthManager = AuthManager;
export default AuthManager;
