import { FcGoogle } from "react-icons/fc";
import { SiGithub } from "react-icons/si";

export const STATUS_LABELS = {
  draft: "Սևագիր",
  in_review: "Վերանայման մեջ",
  needs_check: "Ստուգման կարիք ունի",
  published: "Հրապարակված",
  archived: "Արխիվացված",
} as const;

export const STATUS_VARIANTS = {
  draft: "secondary",
  in_review: "default",
  needs_check: "outline",
  published: "default",
  archived: "secondary",
} as const;

export const LETTERS = ["Ա", "Բ", "Գ", "Դ"];

export const REPORT_STATUS_LABELS = {
  new: "Նոր",
  accepted: "Ընդունված",
  rejected: "Մերժված",
  fixed: "Ուղղված",
} as const;

export const REPORT_STATUS_VARIANTS = {
  new: "default",
  accepted: "secondary",
  rejected: "destructive",
  fixed: "outline",
} as const;

export const NO_SPONSOR = "none";

export const ROLE_LABELS = {
  user: "Օգտատեր",
  content_editor: "Բովանդակության խմբագիր",
  reviewer: "Վերանայող",
  admin: "Ադմինիստրատոր",
} as const;

export const CARD_CLASSNAME = "space-y-4 rounded-md border bg-card/60 p-4 text-card-foreground shadow-sm";
export const PROVIDERS = [
  { id: "google", name: "Google", Icon: FcGoogle },
  { id: "github", name: "GitHub", Icon: SiGithub },
] as const;

export const PASSWORD_FIELDS = [
  { name: "currentPassword", label: "Ընթացիկ գաղտնաբառ", autoComplete: "current-password" },
  { name: "newPassword", label: "Նոր գաղտնաբառ", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Կրկնեք նոր գաղտնաբառը", autoComplete: "new-password" },
] as const;