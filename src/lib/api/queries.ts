import { queryOptions, skipToken } from '@tanstack/react-query';
import { type GetSkillListParams, type GetBlogPostListParams } from '@/lib/api/schemas.ts';
import {
    getProjectList,
    getProject,
    getSkillList,
    getSkill,
    getBlogPostList,
    getBlogPost,
} from '@/lib/api/service.ts';

// ==================== PROJECTS ====================
export const projectsQueryOptions = () => {
    return queryOptions({
        queryKey: ['projects'],
        queryFn: () => getProjectList(),
    });
};

export const projectQueryOptions = (id: string) => {
    return queryOptions({
        queryKey: ['projects', id],
        queryFn: () => getProject(id),
    });
};

// ==================== SKILLS ====================
export const skillsQueryOptions = (params: GetSkillListParams | null) => {
    return queryOptions({
        queryKey: ['skills', params],
        queryFn: params !== null ? () => getSkillList(params) : skipToken,
    });
};

export const skillQueryOptions = (id: string) => {
    return queryOptions({
        queryKey: ['skills', id],
        queryFn: () => getSkill(id),
    });
};

// ==================== BLOG POSTS ====================
export const blogPostsQueryOptions = (params: GetBlogPostListParams) => {
    return queryOptions({
        queryKey: ['blogPosts', params],
        queryFn: () => getBlogPostList(params),
    });
};

export const blogPostQueryOptions = (id: string) => {
    return queryOptions({
        queryKey: ['blogPosts', id],
        queryFn: () => getBlogPost(id),
    });
};
