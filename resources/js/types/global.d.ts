import type { Auth } from '@/types/auth';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            tableSession: {
                id: number | null;
                number: string | null;
            };
            [key: string]: unknown;
        };
    }
}
