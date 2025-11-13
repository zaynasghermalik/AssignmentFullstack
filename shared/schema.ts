import { z } from "zod";

// Resume Section Types
export const sectionTypes = [
  "about",
  "experience",
  "projects",
  "articles",
  "contact",
] as const;

export type SectionType = (typeof sectionTypes)[number];

// About Me Section
export const aboutSectionSchema = z.object({
  id: z.string(),
  type: z.literal("about"),
  order: z.number(),
  content: z.string(),
  profileImage: z.string().optional(),
});

export type AboutSection = z.infer<typeof aboutSectionSchema>;

// Experience Entry
export const experienceEntrySchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  current: z.boolean().default(false),
  description: z.string(),
});

export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;

// Experience Section
export const experienceSectionSchema = z.object({
  id: z.string(),
  type: z.literal("experience"),
  order: z.number(),
  entries: z.array(experienceEntrySchema),
});

export type ExperienceSection = z.infer<typeof experienceSectionSchema>;

// GitHub Repository
export const githubRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  html_url: z.string(),
  stargazers_count: z.number(),
  language: z.string().nullable(),
  updated_at: z.string(),
});

export type GithubRepo = z.infer<typeof githubRepoSchema>;

// Projects Section
export const projectsSectionSchema = z.object({
  id: z.string(),
  type: z.literal("projects"),
  order: z.number(),
  githubUsername: z.string(),
  repositories: z.array(githubRepoSchema).default([]),
});

export type ProjectsSection = z.infer<typeof projectsSectionSchema>;

// Medium Article
export const mediumArticleSchema = z.object({
  title: z.string(),
  link: z.string(),
  pubDate: z.string(),
  description: z.string(),
  guid: z.string(),
});

export type MediumArticle = z.infer<typeof mediumArticleSchema>;

// Articles Section
export const articlesSectionSchema = z.object({
  id: z.string(),
  type: z.literal("articles"),
  order: z.number(),
  mediumUsername: z.string(),
  articles: z.array(mediumArticleSchema).default([]),
});

export type ArticlesSection = z.infer<typeof articlesSectionSchema>;

// Contact Info
export const contactInfoSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  linkedin: z.string().url().optional(),
  github: z.string().url().optional(),
  website: z.string().url().optional(),
});

export type ContactInfo = z.infer<typeof contactInfoSchema>;

// Contact Section
export const contactSectionSchema = z.object({
  id: z.string(),
  type: z.literal("contact"),
  order: z.number(),
  info: contactInfoSchema,
});

export type ContactSection = z.infer<typeof contactSectionSchema>;

// Union type for all sections
export type ResumeSection =
  | AboutSection
  | ExperienceSection
  | ProjectsSection
  | ArticlesSection
  | ContactSection;

// Complete Resume Data
export const resumeDataSchema = z.object({
  sections: z.array(
    z.union([
      aboutSectionSchema,
      experienceSectionSchema,
      projectsSectionSchema,
      articlesSectionSchema,
      contactSectionSchema,
    ])
  ),
  theme: z.enum(["classic", "modern"]),
  personalInfo: z.object({
    name: z.string(),
    title: z.string(),
  }),
});

export type ResumeData = z.infer<typeof resumeDataSchema>;

// API Request/Response Types
export const fetchGithubReposRequestSchema = z.object({
  username: z.string(),
});

export type FetchGithubReposRequest = z.infer<
  typeof fetchGithubReposRequestSchema
>;

export const fetchMediumArticlesRequestSchema = z.object({
  username: z.string(),
});

export type FetchMediumArticlesRequest = z.infer<
  typeof fetchMediumArticlesRequestSchema
>;

export const generatePdfRequestSchema = z.object({
  resumeData: resumeDataSchema,
});

export type GeneratePdfRequest = z.infer<typeof generatePdfRequestSchema>;
