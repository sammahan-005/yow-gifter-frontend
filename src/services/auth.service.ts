import { apiRequest } from "./api";

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone?: string;
  city: string;
  neighborhood: string;
  age?: number;
  bio?: string;
  avatarUrl?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserProfile;
}

export function parseLocation(cityStr?: string | null, neighborhoodStr?: string | null) {
  const defaultCity = cityStr || "Yaoundé";
  const defaultNeighborhood = neighborhoodStr || "Melen";

  if (defaultNeighborhood.includes(" - ")) {
    const parts = defaultNeighborhood.split(" - ");
    return {
      city: parts[0].trim(),
      neighborhood: parts[1].trim(),
    };
  }

  return {
    city: defaultCity,
    neighborhood: defaultNeighborhood,
  };
}

let pendingMe: { token: string | null; promise: Promise<UserProfile> } | null = null;

function persistSession(data: AuthResponse) {
  if (typeof window !== "undefined") {
    localStorage.setItem("yg_jwt", data.token);
    localStorage.setItem("yg_authenticated", "true");
    localStorage.setItem(
      "yg_username",
      data.user.firstName
        ? `${data.user.firstName} ${data.user.lastName ? data.user.lastName[0] + "." : ""}`
        : data.user.username
    );
    localStorage.setItem("yg_user_email", data.user.email);
  }
}

export const authService = {
  async login(identifier: string, password: string): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: identifier, password }),
    });
    persistSession(data);
    return data;
  },

  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    });
    persistSession(data);
    return data;
  },

  async register(formData: {
    email: string;
    password: string;
    username: string;
    firstName?: string;
    lastName?: string;
    neighborhood: string;
    phone?: string;
    age?: number;
    bio?: string;
  }): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    persistSession(data);
    return data;
  },

  getMe(): Promise<UserProfile> {
    const token = typeof window !== "undefined" ? localStorage.getItem("yg_jwt") : null;
    if (pendingMe?.token === token) return pendingMe.promise;

    const entry = {
      token,
      promise: apiRequest<UserProfile>("/auth/me").finally(() => {
        if (pendingMe === entry) pendingMe = null;
      }),
    };
    pendingMe = entry;
    return entry.promise;
  },

  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async uploadAvatar(file: File): Promise<UserProfile> {
    const formData = new FormData();
    formData.append("file", file);
    
    return apiRequest<UserProfile>("/users/me/avatar", {
      method: "POST",
      body: formData,
    });
  },

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("yg_jwt");
      localStorage.removeItem("yg_authenticated");
      localStorage.removeItem("yg_username");
      localStorage.removeItem("yg_user_email");
    }
  },
};