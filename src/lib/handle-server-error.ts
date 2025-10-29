import { AxiosError } from 'axios';
import { PostgrestError } from '@supabase/supabase-js';
import { toast } from 'sonner';

export function handleServerError(error: unknown) {
    console.log(error);

    let errMsg = 'Something went wrong!';

    if (error && typeof error === 'object' && 'status' in error && Number(error.status) === 204) {
        errMsg = 'Content not found.';
    }

    // Handle Supabase errors
    if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
        const pgError = error as PostgrestError;
        errMsg = pgError.message || errMsg;
    }

    // Keep axios error handling for backward compatibility
    if (error instanceof AxiosError) {
        errMsg = error.response?.data.title;
    }

    toast.error(errMsg);
}
