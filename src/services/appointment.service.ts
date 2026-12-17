import { apiRequest } from "./api";

export type AppointmentStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";
export type AppointmentRole = "DONOR" | "BENEFICIARY";

export interface AppointmentCounterpart {
  id: number;
  username: string;
  firstName: string;
  city: string;
  neighborhood: string;
  avatarUrl?: string | null;
  isVerified: boolean;
}

export interface AppointmentItem {
  id: number;
  conversationId: number;
  donationId: number;
  donationTitle: string;
  donationImageUrl?: string | null;
  donationStatus: string;
  scheduledAt: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  status: AppointmentStatus;
  role: AppointmentRole;
  counterpart: AppointmentCounterpart;
  completedAt?: string | null;
}

export const QR_PREFIX = "yowgifter:";

export const appointmentService = {
  async getMine(): Promise<AppointmentItem[]> {
    return apiRequest<AppointmentItem[]>("/appointments");
  },

  async schedule(
    conversationId: number | string,
    scheduledAt: string,
    location: string,
    latitude?: number | null,
    longitude?: number | null
  ): Promise<AppointmentItem> {
    return apiRequest<AppointmentItem>(
      `/conversations/${conversationId}/appointment`,
      {
        method: "PUT",
        body: JSON.stringify({
          scheduledAt,
          location,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
        }),
      }
    );
  },

  async getHandoverCode(appointmentId: number | string): Promise<string> {
    const res = await apiRequest<{ code: string }>(
      `/appointments/${appointmentId}/handover-code`
    );
    return res.code;
  },

  async confirmHandover(
    appointmentId: number | string,
    code: string
  ): Promise<AppointmentItem> {
    return apiRequest<AppointmentItem>(
      `/appointments/${appointmentId}/confirm`,
      {
        method: "POST",
        body: JSON.stringify({ code }),
      }
    );
  },
};