import type { auth } from "../auth";
import type { PROVIDERS, ROLE_LABELS } from "../constants";

export type UserHasPermissionParams = NonNullable<Parameters<typeof auth.api.userHasPermission>[0]>;
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  banExpires?: Date | null;
  createdAt: Date;

  specialtyId?: string | null;
  professionalStatus?: string | null;
  workplace?: string | null;
  hcpVerified?: string | null;
  organizationId?: string | null;
  registryNumber?: string | null;
};
export type RoleType = keyof typeof ROLE_LABELS;
export type Provider = (typeof PROVIDERS)[number]["id"];
export type LinkedAccount = {
  id: string;
  providerId: string;
};
export type Profile = {
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
};