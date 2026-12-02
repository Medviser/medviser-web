export { cn } from "cn"

export const BASE_URL = process.env.NODE_ENV==="production" ? "https://medviser.vercel.app" : "http://localhost:3000"
export const absoluteURL = (path?: `/${string}`) => !path ? BASE_URL : `${BASE_URL}${path}`
export const getInitialsFromName = (name: string) => name.trim().split(/\s+/).map(word => word[0].toUpperCase()).join('');
export function normalizeBool(value: unknown): boolean {
     if (typeof value === "boolean") return value;
     if (value === "true") return true;
     if (value === "false") return false;
     throw new Error(`Անվավեր boolean արժեք՝ ${value}`);
}
export function parseJSONField(value: unknown): unknown {
     if (typeof value !== "string") return value;
     try {
          return JSON.parse(value);
     } catch {
          return value;
     }
}