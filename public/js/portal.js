/**
 * Cosmic Reviews 2 - Partner Portal Logic
 * Dashboard, client management, commissions, gamification
 * Fully integrated with Supabase REST API
 */

class PartnerPortal {
    constructor() {
        this.authManager = null;
        this.apiClient = null;
        this.partnerId = null;
        this.partner = null;
        this.clients = [];
        this.commissions = [];
        this.leaderboard = [];
    }

    /**
     * Initialize portal with authentication and API
     */
    async init() {
        try {
            // Wait for global objects to be available
            if (!window.AuthManager || !window.SupabaseClient) {
                console.error('AuthManager or SupabaseClient not loaded');
                setTimeout(() => this.init(), 100);
                return;
            }

            this.authManager = new window.AuthManager();
            this.apiClient = new window.SupabaseClient();

            // Initialize authentication
            const isAuthenticated = await this.authManager.init();

            if (!isAuthenticated) {
                this.authManager.requireAuth('/index.html?tab=login');
                return;
            }

            // Get partner ID from authenticated user
            const user = this.authManager.getUser();
            const token = this.authManager.getToken();

            if (!user || !token) {
                this.authManager.requireAuth();
                return;
            }

            // Get partner record by email
            const { data: partnerData, error: partnerError } = await this.apiClient.getPartnerByEmail(
                user.email,
                token
            );

            if (partnerError || !partnerData || !partnerData[0]) {
                this.handleError('Partner record not found. Please contact support.');
                return;
            }

            this.partnerId = partnerData[0].id;
            this.partner = partnerData[0];

            // Load all dashboard data
            await this.loadDashboard();
            this.render();
        } catch (error) {
            console.error('Portal init error:', error);
            this.handleError(error);
        }
    }

    /**
     * Load all dashboard data from Supabase
     */
    async loadDashboard() {
        try {
            const token = this.authManager.getToken();

            // Load partner data
            const { data: partnerData } = await this.apiClient.getPartner(this.partnerId, token);
            if (partnerData && partnerData[0]) {
                this.partner = partnerData[0];
            }

            // Load clients
            const { data: clientsData, error: clientsError } = await this.apiClient.getPartnerClients(
                this.partnerId,
                token
            );
            if (!clientsError) {
                this.clients = clientsData || [];
            } else {
                console.warn('Error loading clients:', clientsError);
            }

            // Load commissions
            const { data: commissionsData, error: commissionsError } = await this.apiClient.getPartnerCommissions(
                this.partnerId,
                token
            );
            if (!commissionsError) {
                this.commissions = commissionsData || [];
            } else {
                console.warn('Error loading commissions:', commissionsError);
            }

            // Load leaderboard
            const { data: leaderboardData, error: leaderboardError } = await this.apiClient.getLeaderboard(token);
            if (!leaderboardError) {
                this.leaderboard = leaderboardData || [];
            } else {
                console.warn('Error loading leaderboard:', leaderboardError);
            }
        } catch (error) {
            console.error('Dashboard load error:', error);
            throw error;
        }
    }

    /**
     * Render all dashboard sections
     */
    render() {
        this.renderOverview();
        this.renderClientsList();
        this.renderCommissions();
        this.renderLeaderboard();
        this.renderPartnerInfo();
    }

    /**
     * Render overview stats
     */
    renderOverview() {
        const totalClients = this.clients.length;
        const activeClients = this.clients.filter(c => c.status === 'active').length;
        const totalRevenue = this.commissions.reduce((sum, c) => sum + (c.amount || 0), 0);

        const overviewElement = document.getElementById('overview-stats');
        if (overviewElement) {
            overviewElement.innerHTML = `
                <div class="stat-card">
                    <h3>${totalClients}</h3>
                    <p>Total Clients</p>
                </div>
                <div class="stat-card">
                    <h3>${activeClients}</h3>
                    <p>Active Clients</p>
                </div>
                <div class="stat-card">
                    <h3>€${totalRevenue.toFixed(2)}</h3>
                    <p>Total Revenue</p>
                </div>
            `;
        }
    }

    /**
     * Render clients list
     */
    renderClientsList() {
        const clientsElement = document.getElementById('clients-list');
        if (!clientsElement) return;

        if (!this.clients || this.clients.length === 0) {
            clientsElement.innerHTML = `
                <div class="empty-state">
                    <p>No clients yet. <button class="btn-primary" onclick="portal.showAddClientModal()">Add Client</button></p>
                </div>
            `;
            return;
        }

        const clientsHTML = this.clients.map(client => `
            <tr>
                <td>${client.name || '-'}</td>
                <td>${client.plan || '-'}</td>
                <td><span class="badge badge-${client.status}">${client.status || 'unknown'}</span></td>
                <td>${client.activation_date ? client.activation_date.substring(0, 10) : '-'}</td>
                <td>${client.contract_end ? client.contract_end.substring(0, 10) : '-'}</td>
                <td>${client.city || '-'}</td>
                <td>€${(client.commission_monthly || 0).toFixed(2)}</td>
                <td>
                    <button class="btn-action" onclick="portal.viewClient('${client.id}')">View</button>
                </td>
            </tr>
        `).join('');

        clientsElement.innerHTML = `
            <div class="clients-header">
                <button class="btn-primary" onclick="portal.showAddClientModal()">+ Add Client</button>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Client Name</th>
                        <th>Plan</th>
                        <th>Status</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>City</th>
                        <th>Commission</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>${clientsHTML}</tbody>
            </table>
        `;
    }

    /**
     * Render commissions section
     */
    renderCommissions() {
        const commissionsElement = document.getElementById('commissions-list');
        if (!commissionsElement) return;

        // Calculate monthly total
        const currentMonth = new Date().toISOString().substring(0, 7);
        const monthlyTotal = this.commissions
            .filter(c => c.month && c.month.substring(0, 7) === currentMonth)
            .reduce((sum, c) => sum + (c.amount || 0), 0);

        // Calculate 12-month history
        const monthlyHistory = this.getMonthlyHistory();

        const commissionsHTML = this.commissions.slice(0, 20).map(c => `
            <tr>
                <td>${this.getClientName(c.client_id)}</td>
                <td>€${(c.amount || 0).toFixed(2)}</td>
                <td>${c.month || '-'}</td>
                <td>${c.type || 'Recurring'}</td>
                <td><span class="badge badge-${c.status}">${c.status || 'pending'}</span></td>
            </tr>
        `).join('');

        commissionsElement.innerHTML = `
            <div class="commission-summary">
                <div class="summary-card">
                    <h3>€${monthlyTotal.toFixed(2)}</h3>
                    <p>This Month</p>
                </div>
            </div>
            <div class="commission-chart">
                <h4>12-Month History</h4>
                ${this.renderMonthlyChart(monthlyHistory)}
            </div>
            <div class="commission-details">
                <h4>Detailed Commissions</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Client</th>
                            <th>Amount</th>
                            <th>Month</th>
                            <th>Type</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${commissionsHTML || '<tr><td colspan="5">No commissions yet</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    }

    /**
     * Helper: Get client name by ID
     */
    getClientName(clientId) {
        const client = this.clients.find(c => c.id === clientId);
        return client ? client.name : clientId.substring(0, 8) + '...';
    }

    /**
     * Render leaderboard
     */
    renderLeaderboard() {
        const leaderboardElement = document.getElementById('leaderboard');
        if (!leaderboardElement) return;

        if (!this.leaderboard || this.leaderboard.length === 0) {
            leaderboardElement.innerHTML = '<p>Loading leaderboard...</p>';
            return;
        }

        const currentPartnerRank = this.leaderboard.find(p => p.partner_id === this.partnerId);

        const leaderboardHTML = this.leaderboard.slice(0, 10).map((entry, index) => {
            const isCurrent = entry.partner_id === this.partnerId;
            const badgesText = entry.badges && Array.isArray(entry.badges)
                ? entry.badges.join(', ')
                : (entry.badges ? entry.badges.toString() : '-');

            return `
                <tr ${isCurrent ? 'class="highlight"' : ''}>
                    <td class="rank">${index + 1}</td>
                    <td>${entry.partner_id ? 'Partner ' + entry.partner_id.substring(0, 8) : 'Unknown'}</td>
                    <td>€${(entry.total_commission || 0).toFixed(2)}</td>
                    <td>${entry.client_count || 0}</td>
                    <td>${badgesText}</td>
                </tr>
            `;
        }).join('');

        leaderboardElement.innerHTML = `
            <div class="leaderboard-header">
                ${currentPartnerRank ? `
                    <p>Your Position: <strong>#${currentPartnerRank.rank || 'N/A'}</strong></p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min((currentPartnerRank.rank || 1) / (this.leaderboard.length || 1) * 100, 100)}%"></div>
                    </div>
                ` : '<p>Loading your ranking...</p>'}
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Partner</th>
                        <th>Total Commission</th>
                        <th>Clients</th>
                        <th>Badges</th>
                    </tr>
                </thead>
                <tbody>${leaderboardHTML}</tbody>
            </table>
        `;
    }

    /**
     * Render partner info in sidebar
     */
    renderPartnerInfo() {
        const infoElement = document.getElementById('partner-info');
        if (!infoElement || !this.partner) return;

        infoElement.innerHTML = `
            <div class="partner-profile">
                <h3>${this.partner.name || 'Partner'}</h3>
                <p class="company">${this.partner.company || 'N/A'}</p>
                <p class="city">${this.partner.city || 'N/A'}</p>
                <p class="tier">Tier: <strong>${this.partner.tier || 'Starter'}</strong></p>
                <button class="btn-logout" onclick="portal.logout()">Logout</button>
            </div>
        `;
    }

    /**
     * Calculate 12-month commission history
     */
    getMonthlyHistory() {
        const months = {};
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = date.toISOString().substring(0, 7);
            months[monthKey] = 0;
        }

        this.commissions.forEach(c => {
            if (c.month) {
                const monthKey = c.month.substring(0, 7);
                if (months.hasOwnProperty(monthKey)) {
                    months[monthKey] += c.amount || 0;
                }
            }
        });

        return months;
    }

    /**
     * Render monthly chart
     */
    renderMonthlyChart(monthlyHistory) {
        const values = Object.values(monthlyHistory);
        const maxAmount = Math.max(...values, 1);
        const bars = Object.entries(monthlyHistory).map(([month, amount]) => {
            const height = (amount / maxAmount) * 100;
            return `
                <div class="chart-bar" style="height: ${height}%;" title="${month}: €${amount.toFixed(2)}"></div>
            `;
        }).join('');

        return `<div class="chart">${bars}</div>`;
    }

    /**
     * Show add client modal
     */
    showAddClientModal() {
        const modal = document.getElementById('addClientModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    /**
     * View client details
     */
    viewClient(clientId) {
        const client = this.clients.find(c => c.id === clientId);
        if (!client) {
            this.handleError('Client not found');
            return;
        }

        alert(`Client: ${client.name}\nEmail: ${client.email}\nPlan: ${client.plan}\nStatus: ${client.status}`);
    }

    /**
     * Create new client
     */
    async createClient(clientData) {
        try {
            const token = this.authManager.getToken();

            const newClientData = {
                partner_id: this.partnerId,
                name: clientData.client_name,
                email: clientData.client_email,
                plan: clientData.plan || 'Starter',
                city: clientData.city || null,
                activation_date: clientData.activation_date,
                contract_end: clientData.contract_end,
                status: 'active',
                commission_monthly: 0,
            };

            const { data: responseData, error } = await this.apiClient.createClient(newClientData, token);

            if (error) {
                this.handleError(`Error creating client: ${error}`);
                return;
            }

            // Reload dashboard
            await this.loadDashboard();
            this.render();

            // Close modal
            const modal = document.getElementById('addClientModal');
            if (modal) {
                modal.style.display = 'none';
            }

            alert('Client added successfully!');
            return responseData;
        } catch (error) {
            console.error('Create client error:', error);
            this.handleError(error);
        }
    }

    /**
     * Logout
     */
    async logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.authManager.signOut();
            window.location.href = '/index.html?tab=login';
        }
    }

    /**
     * Handle errors
     */
    handleError(error) {
        const message = typeof error === 'string' ? error : (error?.message || 'An error occurred');
        console.error('Portal error:', error);
        alert('Error: ' + message);
    }
}

// Initialize portal when document is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.portal = new PartnerPortal();
        window.portal.init();
    });
} else {
    window.portal = new PartnerPortal();
    window.portal.init();
}

// Export for use in other scripts
export default PartnerPortal;
