export interface Workspace {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  user_id: string;
  email: string;
  role_name: string;
}

export interface Role {
  id: number;
  name: string;
}

export interface WorkspaceCreate {
  name: string;
  slug?: string | null;
}

export interface WorkspaceUpdate {
  name?: string | null;
  slug?: string | null;
}

export interface WorkspaceMemberAdd {
  user_id?: string | null;
  email?: string | null;
  role_id: number;
}
