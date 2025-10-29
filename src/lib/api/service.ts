import {
    ProjectListDto,
    ProjectDto,
    type ProjectUpsertDto,
    SkillListDto,
    SkillDto,
    type SkillUpsertDto,
    type GetSkillListParams,
    BlogPostListDto,
    BlogPostDto,
    type BlogPostUpsertDto,
    type GetBlogPostListParams,
} from '@/lib/api/schemas.ts';
import { supabase } from '@/lib/supabase';

// Helper to convert snake_case to camelCase
function toCamelCase<T extends Record<string, unknown>>(obj: T): ProjectDto | SkillDto | BlogPostDto {
    const result: Record<string, unknown> = {};
    for (const key in obj) {
        const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
        result[camelKey] = obj[key];
    }
    return result as ProjectDto | SkillDto | BlogPostDto;
}

// Helper to convert camelCase to snake_case
function toSnakeCase(obj: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const key in obj) {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        result[snakeKey] = obj[key];
    }
    return result;
}

// ==================== PROJECTS ====================
export async function getProjectList(): Promise<ProjectDto[]> {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    const projects = (data || []).map(toCamelCase);
    return ProjectListDto.parse(projects);
}

export async function getProject(id: string): Promise<ProjectDto> {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    if (!data) throw new Error('Project not found');
    return ProjectDto.parse(toCamelCase(data));
}

export async function createProject(payload: ProjectUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('projects')
        .insert([toSnakeCase(payload as unknown as Record<string, unknown>)]);

    if (error) throw error;
}

export async function updateProject(id: string, payload: ProjectUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('projects')
        .update(toSnakeCase(payload as unknown as Record<string, unknown>))
        .eq('id', id);

    if (error) throw error;
}

export async function deleteProject(id: string): Promise<void> {
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// ==================== SKILLS ====================
export async function getSkillList(params: GetSkillListParams): Promise<SkillDto[]> {
    const { data, error } = await supabase
        .from('skills')
        .select('*')
        .eq('project_id', params.projectId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    const skills = (data || []).map(toCamelCase);
    return SkillListDto.parse(skills);
}

export async function getSkill(id: string): Promise<SkillDto> {
    const { data, error } = await supabase
        .from('skills')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    if (!data) throw new Error('Skill not found');
    return SkillDto.parse(toCamelCase(data));
}

export async function createSkill(payload: SkillUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('skills')
        .insert([toSnakeCase(payload as unknown as Record<string, unknown>)]);

    if (error) throw error;
}

export async function updateSkill(id: string, payload: SkillUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('skills')
        .update(toSnakeCase(payload as unknown as Record<string, unknown>))
        .eq('id', id);

    if (error) throw error;
}

export async function deleteSkill(id: string): Promise<void> {
    const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// ==================== BLOG POSTS ====================
export async function getBlogPostList(params: GetBlogPostListParams): Promise<BlogPostDto[]> {
    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('skill_id', params.skillId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    const blogPosts = (data || []).map(toCamelCase);
    return BlogPostListDto.parse(blogPosts);
}

export async function getBlogPost(id: string): Promise<BlogPostDto> {
    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    if (!data) throw new Error('Blog post not found');
    return BlogPostDto.parse(toCamelCase(data));
}

export async function createBlogPost(payload: BlogPostUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('blog_posts')
        .insert([toSnakeCase(payload as unknown as Record<string, unknown>)]);

    if (error) throw error;
}

export async function updateBlogPost(id: string, payload: BlogPostUpsertDto): Promise<void> {
    const { error } = await supabase
        .from('blog_posts')
        .update(toSnakeCase(payload as unknown as Record<string, unknown>))
        .eq('id', id);

    if (error) throw error;
}

export async function deleteBlogPost(id: string): Promise<void> {
    const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', id);

    if (error) throw error;
}
