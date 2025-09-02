import { User, Partner, CreateUserRequest, CreatePartnerRequest, UpdateUserRequest } from '@/types/user';

const USER_MANAGEMENT_API_URL = process.env.NEXT_PUBLIC_USER_MANAGEMENT_API_URL || 'https://hruupk3q5c.execute-api.us-east-1.amazonaws.com/dev';

class UserManagementApi {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private async fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    const url = `${USER_MANAGEMENT_API_URL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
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