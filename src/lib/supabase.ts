import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export type Database = {
    public: {
        Tables: {
            projects: {
                Row: {
                    id: string;
                    name: string;
                    description: string;
                    tech_stack: string[];
                    github_url: string | null;
                    live_url: string | null;
                    image_url: string | null;
                    status: 'completed' | 'in-progress' | 'archived';
                    category: string;
                    start_date: string;
                    end_date: string | null;
                    featured: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    description: string;
                    tech_stack: string[];
                    github_url?: string | null;
                    live_url?: string | null;
                    image_url?: string | null;
                    status: 'completed' | 'in-progress' | 'archived';
                    category: string;
                    start_date: string;
                    end_date?: string | null;
                    featured: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    description?: string;
                    tech_stack?: string[];
                    github_url?: string | null;
                    live_url?: string | null;
                    image_url?: string | null;
                    status?: 'completed' | 'in-progress' | 'archived';
                    category?: string;
                    start_date?: string;
                    end_date?: string | null;
                    featured?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            skills: {
                Row: {
                    id: string;
                    project_id: string;
                    name: string;
                    category: 'frontend' | 'backend' | 'devops' | 'design' | 'other';
                    proficiency_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
                    years_of_experience: number;
                    icon: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    project_id: string;
                    name: string;
                    category: 'frontend' | 'backend' | 'devops' | 'design' | 'other';
                    proficiency_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
                    years_of_experience: number;
                    icon?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    project_id?: string;
                    name?: string;
                    category?: 'frontend' | 'backend' | 'devops' | 'design' | 'other';
                    proficiency_level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
                    years_of_experience?: number;
                    icon?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            blog_posts: {
                Row: {
                    id: string;
                    skill_id: string;
                    title: string;
                    slug: string;
                    excerpt: string;
                    content: string;
                    published_date: string;
                    status: 'draft' | 'published';
                    tags: string[];
                    reading_time: number;
                    view_count: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    skill_id: string;
                    title: string;
                    slug: string;
                    excerpt: string;
                    content: string;
                    published_date: string;
                    status: 'draft' | 'published';
                    tags: string[];
                    reading_time: number;
                    view_count?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    skill_id?: string;
                    title?: string;
                    slug?: string;
                    excerpt?: string;
                    content?: string;
                    published_date?: string;
                    status?: 'draft' | 'published';
                    tags?: string[];
                    reading_time?: number;
                    view_count?: number;
                    created_at?: string;
                    updated_at?: string;
                };
            };
        };
    };
};
