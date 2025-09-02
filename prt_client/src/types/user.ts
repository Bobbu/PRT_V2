export interface User {
  username: string;
  email: string;
  status: 'CONFIRMED' | 'UNCONFIRMED' | 'FORCE_CHANGE_PASSWORD';
  enabled: boolean;
  created: string;
  lastModified?: string;
  groups: string[];
  attributes: {
    email: string;
    email_verified: string;
    partner_company?: string;
    role?: string;
  };
}

export interface Partner {
  partner_id: string;
  partner_name: string;
  groups: string[];
  user_count: number;
}

export interface CreateUserRequest {
  email: string;
  role: 'owner' | 'managers' | 'team_members';
  partner_id: string;
  send_invite?: boolean;
  temporary_password?: string;
}

export interface CreatePartnerRequest {
  partner_id: string;
  partner_name: string;
  owner_email?: string;
  owner_name?: string;
}

export interface UpdateUserRequest {
  role?: 'owner' | 'managers' | 'team_members';
  enabled?: boolean;
}

export interface UserContext {
  username: string;
  email: string;
  groups: string[];
  is_admin: boolean;
  partner_company: string | null;
}