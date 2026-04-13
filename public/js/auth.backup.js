/**
 * Cosmic Reviews 2 - Authentication Module
 * Handles Supabase authentication and JWT token management
 */

class AuthManager {
    constructor() {
        this.supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        this.supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        this.currentUser = null;
        this.token = null;
        this.init();
    }

    /**
     * Initialize authentication
     */
    async init() {
        // Check for existing session in localStorage
        const storedToken = localStorage.getItem('cosmic_auth_token');
        const storedUser = localStorage.getItem('cosmic_auth_user');
        
        if (storedToken && storedUser) {
            this.token = storedToken;
            this.currentUser = JSON.parse(storedUser);
            await this.verifyToken();
        }
    }

    /**
     * Sign up new partner
     */
    async signUp(email, password, partnerData) {
        try {
            const response = await fetch(`${this.supabaseUrl}/auth/v1/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseAnonKey,
                },
                body: JSON.stringify({
                    email,
                    password,
                    data: partnerData,
                }),
            });

            if (!response.ok) {
                throw new Error('Signup failed');
            }

            const data = await response.json();
            this.setSession(data);
            return data;
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    }

    /**
     * Sign in partner
     */
    async signIn(email, password) {
        try {
            const response = await fetch(`${this.supabaseUrl}/auth/v1/token?grant_type=password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseAnonKey,
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            if (!response.ok) {
                throw new Error('Login failed');
            }

            const data = await response.json();
            this.setSession(data);
            return data;
        } catch (error) {
            console.error('Signin error:', error);
            throw error;
        }
    }

    /**
     * Set session after auth
     */
    setSession(data) {
        this.token = data.access_token;
        this.currentUser = data.user;
        
        // Store in localStorage
        localStorage.setItem('cosmic_auth_token', this.token);
        localStorage.setItem('cosmic_auth_user', JSON.stringify(this.currentUser));
    }

    /**
     * Verify token validity
     */
    async verifyToken() {
        try {
            const response = await fetch(`${this.supabaseUrl}/auth/v1/user`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'apikey': this.supabaseAnonKey,
                },
            });

            if (!response.ok) {
                this.clearSession();
                return false;
            }

            return true;
        } catch (error) {
            console.error('Token verification error:', error);
            this.clearSession();
            return false;
        }
    }

    /**
     * Sign out
     */
    async signOut() {
        try {
            // Call Supabase logout endpoint if needed
            this.clearSession();
        } catch (error) {
            console.error('Signout error:', error);
        }
    }

    /**
     * Clear session
     */
    clearSession() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('cosmic_auth_token');
        localStorage.removeItem('cosmic_auth_user');
    }

    /**
     * Get current user
     */
    getUser() {
        return this.currentUser;
    }

    /**
     * Get auth token
     */
    getToken() {
        return this.token;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return !!this.token && !!this.currentUser;
    }

    /**
     * Redirect to login if not authenticated
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/partner-portal.html?auth=login';
        }
    }
}

// Initialize global auth manager
const authManager = new AuthManager();