import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface Collaborator {
  userId: string;
  username: string;
  email: string;
  permission: 'owner' | 'editor' | 'viewer';
  joinedAt: string;
  cursorPosition?: {
    line: number;
    column: number;
  };
  color?: string;
}

export interface CollaborationSession {
  sessionId: string;
  title: string;
  description?: string;
  language: string;
  code: string;
  collaborators: Collaborator[];
  isPublic: boolean;
  isRecording: boolean;
  ownerId: string;
  createdAt: string;
  lastActivity: string;
}

export interface CreateSessionData {
  title: string;
  language?: string;
  description?: string;
  isPublic?: boolean;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const collaborationService = {
  /**
   * Create a new collaboration session
   */
  async createSession(data: CreateSessionData): Promise<CollaborationSession> {
    const response = await axios.post(
      `${API_URL}/api/collaboration/sessions`,
      data,
      getAuthHeaders()
    );
    return response.data;
  },

  /**
   * Get a collaboration session
   */
  async getSession(sessionId: string): Promise<CollaborationSession> {
    const response = await axios.get(
      `${API_URL}/api/collaboration/sessions/${sessionId}`,
      getAuthHeaders()
    );
    return response.data;
  },

  /**
   * Join a collaboration session
   */
  async joinSession(sessionId: string, permission?: 'owner' | 'editor' | 'viewer'): Promise<CollaborationSession> {
    const response = await axios.post(
      `${API_URL}/api/collaboration/sessions/${sessionId}/join`,
      { permission },
      getAuthHeaders()
    );
    return response.data;
  },

  /**
   * Leave a collaboration session
   */
  async leaveSession(sessionId: string): Promise<void> {
    await axios.post(
      `${API_URL}/api/collaboration/sessions/${sessionId}/leave`,
      {},
      getAuthHeaders()
    );
  },

  /**
   * Get user's collaboration sessions
   */
  async getUserSessions(): Promise<CollaborationSession[]> {
    const response = await axios.get(
      `${API_URL}/api/collaboration/sessions`,
      getAuthHeaders()
    );
    return response.data;
  },

  /**
   * Update collaborator permission
   */
  async updatePermission(
    sessionId: string,
    userId: string,
    permission: 'owner' | 'editor' | 'viewer'
  ): Promise<void> {
    await axios.put(
      `${API_URL}/api/collaboration/sessions/${sessionId}/permission`,
      { userId, permission },
      getAuthHeaders()
    );
  },

  /**
   * Toggle recording
   */
  async toggleRecording(sessionId: string): Promise<{ isRecording: boolean }> {
    const response = await axios.post(
      `${API_URL}/api/collaboration/sessions/${sessionId}/recording`,
      {},
      getAuthHeaders()
    );
    return response.data;
  },
};







