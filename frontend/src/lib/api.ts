export interface User {
  id: number;
  full_name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DetectionRecord {
  id: number;
  file_name: string;
  media_type: "image" | "video";
  result: "REAL" | "POTENTIALLY FAKE";
  confidence: number;
  ai_probability: number;
  face_analysis: string;
  summary: string;
  created_at: string;
  cleanup_verified?: boolean;
}

export interface DashboardStats {
  total_images: number;
  total_videos: number;
  safe_content: number;
  fake_detected: number;
  recent_activity: DetectionRecord[];
}

export interface ModelStatus {
  available: boolean;
  model_id: string;
  device: string;
  detail?: string;
}

const API_BASE = "/api";

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("veriframe_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) {
        message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // ignore non-JSON body
    }
    throw new Error(message);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const api = {
  async register(full_name: string, email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, email, password }),
    });
    return handleResponse<AuthResponse>(res);
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<AuthResponse>(res);
  },

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse<User>(res);
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/dashboard/stats`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse<DashboardStats>(res);
  },

  async getHistory(): Promise<DetectionRecord[]> {
    const res = await fetch(`${API_BASE}/history`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse<DetectionRecord[]>(res);
  },

  async deleteHistory(recordId: number): Promise<void> {
    const res = await fetch(`${API_BASE}/history/${recordId}`, {
      method: "DELETE",
      headers: { ...getAuthHeaders() },
    });
    return handleResponse<void>(res);
  },

  async getModelStatus(): Promise<ModelStatus> {
    const res = await fetch(`${API_BASE}/model/status`);
    return handleResponse<ModelStatus>(res);
  },

  detectMedia(
    file: File,
    onUploadProgress?: (percent: number) => void
  ): Promise<DetectionRecord> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/detect`);
      const token = localStorage.getItem("veriframe_token");
      if (token) {
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onUploadProgress) {
          const pct = Math.round((event.loaded / event.total) * 100);
          onUploadProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText) as DetectionRecord);
          } catch {
            reject(new Error("Invalid JSON response from server."));
          }
        } else {
          let message = `Detection failed (${xhr.status})`;
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed?.detail) message = parsed.detail;
          } catch {
            // ignore
          }
          reject(new Error(message));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error while connecting to the AI detection backend."));
      };

      const formData = new FormData();
      formData.append("file", file);
      xhr.send(formData);
    });
  },
};
