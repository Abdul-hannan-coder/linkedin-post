/**
 * Persona data from GET /linkedin/persona/ or GET /linkedin/organization-persona/
 */
export interface PersonaData {
  writing_style?: Record<string, unknown>;
  topics_keywords?: Record<string, unknown>;
  content_patterns?: Record<string, unknown>;
  audience?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface PersonaResponse {
  success: boolean;
  message: string;
  data?: PersonaData | null;
  persona_id?: number | null;
  error?: string | null;
}

export interface PersonaDataResponse {
  success: boolean;
  message: string;
  data?: PersonaData | null;
  created_at?: string | null;
  updated_at?: string | null;
}
