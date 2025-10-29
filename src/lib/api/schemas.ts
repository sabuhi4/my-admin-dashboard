import { z } from 'zod';

// Projects (Portfolio Projects)
export const ProjectDto = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    techStack: z.array(z.string()),
    githubUrl: z.string().nullable().optional(),
    liveUrl: z.string().nullable().optional(),
    imageUrl: z.string().nullable().optional(),
    status: z.enum(['completed', 'in-progress', 'archived']),
    category: z.string(),
    startDate: z.string(),
    endDate: z.string().nullable().optional(),
    featured: z.boolean(),
});

export type ProjectDto = z.infer<typeof ProjectDto>;

export const ProjectListDto = z.array(ProjectDto);

export const ProjectUpsertDto = z.object({
    name: z.string(),
    description: z.string(),
    techStack: z.array(z.string()),
    githubUrl: z.string().nullable().optional(),
    liveUrl: z.string().nullable().optional(),
    imageUrl: z.string().nullable().optional(),
    status: z.enum(['completed', 'in-progress', 'archived']),
    category: z.string(),
    startDate: z.string(),
    endDate: z.string().nullable().optional(),
    featured: z.boolean(),
});

export type ProjectUpsertDto = z.infer<typeof ProjectUpsertDto>;

// Skills & Technologies
export const SkillDto = z.object({
    id: z.string(),
    projectId: z.string(),
    name: z.string(),
    category: z.enum(['frontend', 'backend', 'devops', 'design', 'other']),
    proficiencyLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
    yearsOfExperience: z.number(),
    icon: z.string().nullable().optional(),
});

export type SkillDto = z.infer<typeof SkillDto>;

export const SkillListDto = z.array(SkillDto);

export const GetSkillListParams = z.object({
    projectId: z.string(),
});

export type GetSkillListParams = z.infer<typeof GetSkillListParams>;

export const SkillUpsertDto = z.object({
    projectId: z.string(),
    name: z.string(),
    category: z.enum(['frontend', 'backend', 'devops', 'design', 'other']),
    proficiencyLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
    yearsOfExperience: z.number(),
    icon: z.string().nullable().optional(),
});

export type SkillUpsertDto = z.infer<typeof SkillUpsertDto>;

// Blog Posts
export const BlogPostDto = z.object({
    id: z.string(),
    skillId: z.string(),
    title: z.string(),
    slug: z.string(),
    excerpt: z.string(),
    content: z.string(),
    publishedDate: z.string(),
    status: z.enum(['draft', 'published']),
    tags: z.array(z.string()),
    readingTime: z.number().int(),
    viewCount: z.number().int(),
});

export type BlogPostDto = z.infer<typeof BlogPostDto>;

export const BlogPostListDto = z.array(BlogPostDto);

export const GetBlogPostListParams = z.object({
    skillId: z.string(),
});

export type GetBlogPostListParams = z.infer<typeof GetBlogPostListParams>;

export const BlogPostUpsertDto = z.object({
    skillId: z.string(),
    title: z.string(),
    slug: z.string(),
    excerpt: z.string(),
    content: z.string(),
    publishedDate: z.string(),
    status: z.enum(['draft', 'published']),
    tags: z.array(z.string()),
    readingTime: z.number().int(),
    viewCount: z.number().int(),
});

export type BlogPostUpsertDto = z.infer<typeof BlogPostUpsertDto>;
