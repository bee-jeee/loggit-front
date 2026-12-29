export interface UserResponse {
  id: number;
  email: string;
  nickname: string;
}

export type ProjectStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface ProjectResponse {
  id: number;
  name: string;
  repoUrl: string;
  status: ProjectStatus;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
}

export interface ErrorResponse {
  status: number;
  message: string;
  errors: { field: string; message: string }[];
}