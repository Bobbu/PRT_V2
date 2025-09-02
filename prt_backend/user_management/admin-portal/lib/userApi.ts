import { User, Partner, CreateUserRequest, CreatePartnerRequest, UpdateUserRequest } from '../types/user';

const USER_MANAGEMENT_API_URL = process.env.NEXT_PUBLIC_USER_MANAGEMENT_API_URL || 'https://hruupk3q5c.execute-api.us-east-1.amazonaws.com/dev';

class UserManagementApi {
  private token: string | null = null;
  private mockMode: boolean = true; // Enable mock mode for demo

  setToken(token: string) {
    this.token = token;
  }

  private async fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    // Use mock data in demo mode
    if (this.mockMode) {
      return this.getMockData(endpoint, options.method);
    }

    const url = `${USER_MANAGEMENT_API_URL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error ${response.status}: ${error}`);
    }

    return response.json();
  }

  private getMockData(endpoint: string, method: string = 'GET') {
    // Simulate API delay
    return new Promise((resolve) => {
      setTimeout(() => {
        if (endpoint === '/partners' && method === 'GET') {
          resolve({
            partners: [
              { partner_id: 'prints_r_us', partner_name: 'Prints R Us', groups: ['prints_r_us_owner', 'prints_r_us_managers', 'prints_r_us_team_members'], user_count: 3 },
              { partner_id: 'fastprint_solutions', partner_name: 'FastPrint Solutions', groups: ['fastprint_solutions_owner', 'fastprint_solutions_managers', 'fastprint_solutions_team_members'], user_count: 2 },
              { partner_id: 'quality_mail_co', partner_name: 'Quality Mail Co', groups: ['quality_mail_co_owner', 'quality_mail_co_managers', 'quality_mail_co_team_members'], user_count: 1 }
            ],
            count: 3
          });
        } else if (endpoint === '/users' && method === 'GET') {
          resolve({
            users: [
              {
                username: 'admin',
                email: 'admin@c2m.com',
                status: 'CONFIRMED',
                enabled: true,
                created: '2024-01-10T08:00:00Z',
                groups: ['C2M_Admins'],
                attributes: {
                  email: 'admin@c2m.com',
                  email_verified: 'true',
                  partner_company: null,
                  role: 'system_admin'
                }
              },
              {
                username: 'prints_owner',
                email: 'owner@prints-r-us.com',
                status: 'CONFIRMED',
                enabled: true,
                created: '2024-01-15T10:30:00Z',
                groups: ['prints_r_us_owner'],
                attributes: {
                  email: 'owner@prints-r-us.com',
                  email_verified: 'true',
                  partner_company: 'prints_r_us',
                  role: 'owner'
                }
              },
              {
                username: 'prints_manager',
                email: 'manager@prints-r-us.com',
                status: 'CONFIRMED',
                enabled: true,
                created: '2024-01-20T11:00:00Z',
                groups: ['prints_r_us_managers'],
                attributes: {
                  email: 'manager@prints-r-us.com',
                  email_verified: 'true',
                  partner_company: 'prints_r_us',
                  role: 'manager'
                }
              }
            ],
            count: 3
          });
        } else if (method === 'POST') {
          resolve({ message: 'Successfully created', id: Math.random().toString(36).substring(2, 11) });
        } else {
          resolve({ message: 'Success' });
        }
      }, 500);
    });
  }

  // Partner Management
  async getPartners(): Promise<{ partners: Partner[]; count: number }> {
    return this.fetchWithAuth('/partners');
  }

  async createPartner(partner: CreatePartnerRequest): Promise<any> {
    return this.fetchWithAuth('/partners', {
      method: 'POST',
      body: JSON.stringify(partner),
    });
  }

  // User Management
  async getUsers(partner?: string): Promise<{ users: User[]; count: number }> {
    const params = partner ? `?partner=${encodeURIComponent(partner)}` : '';
    return this.fetchWithAuth(`/users${params}`);
  }

  async createUser(user: CreateUserRequest): Promise<any> {
    return this.fetchWithAuth('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUser(username: string, updates: UpdateUserRequest): Promise<any> {
    return this.fetchWithAuth(`/users/${encodeURIComponent(username)}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteUser(username: string): Promise<any> {
    return this.fetchWithAuth(`/users/${encodeURIComponent(username)}`, {
      method: 'DELETE',
    });
  }
}

export const userApi = new UserManagementApi();