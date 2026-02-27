import { z } from "zod";

export const UserDataSchema = z.object({
  university: z.string(),
  yearGraduated: z.string(),
  company: z.string(),
});

export const SourceSchema = z.object({
  content: z.string(),
  favicon: z.string().optional().or(z.literal("")),
  name: z.string(),
  type: z.string(),
  url: z.string().url().optional().or(z.literal("")),
});

export const RootSchema = z.object({
  data: UserDataSchema,
  sources: z.array(SourceSchema),
});

export type UserData = z.infer<typeof UserDataSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type RootData = z.infer<typeof RootSchema>;

export type Provider = "exa" | "tavily" | "linkup";

export interface ProviderConfig {
  name: string;
  defaultSettings: Record<string, unknown>;
  settingsSchema?: Record<string, { type: "string" | "number" | "boolean"; description: string }>;
}
