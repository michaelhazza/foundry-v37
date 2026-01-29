export interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'member';
  organizationId: string;
  passwordHash?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Invitation {
  id: string;
  email: string;
  role: 'admin' | 'member';
  organizationId: string;
  invitedBy: string;
  token: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  organizationId: string;
  createdBy: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Source {
  id: string;
  name: string;
  description: string | null;
  type: 'file_upload' | 'api_connector';
  status: 'pending' | 'validating' | 'ready' | 'error';
  projectId: string;
  organizationId: string;
  filePath: string | null;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  apiConfig: Record<string, unknown> | null;
  recordCount: number | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Configuration {
  id: string;
  name: string;
  sourceId: string;
  organizationId: string;
  piiDetection: Record<string, unknown>;
  schemaNormalization: Record<string, unknown>;
  qualityFiltering: Record<string, unknown>;
  outputFormat: 'jsonl' | 'csv' | 'qa_pairs';
  customSchemaId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ProcessingJob {
  id: string;
  configurationId: string;
  sourceId: string;
  organizationId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  totalRecords: number | null;
  processedRecords: number | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Dataset {
  id: string;
  name: string;
  processingJobId: string;
  sourceId: string;
  projectId: string;
  organizationId: string;
  format: 'jsonl' | 'csv' | 'qa_pairs';
  filePath: string;
  fileSize: number;
  recordCount: number;
  status: 'generating' | 'ready' | 'error';
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CustomSchema {
  id: string;
  name: string;
  description: string | null;
  projectId: string;
  organizationId: string;
  schemaDefinition: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  organizationId: string;
}

export interface AuthenticatedRequest extends import('express').Request {
  user?: JwtPayload;
}
