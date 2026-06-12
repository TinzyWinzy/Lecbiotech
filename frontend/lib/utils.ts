import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function getImageUrl(path: string | undefined | null) {
    if (!path || path === 'no-photo.jpg') return null;
    if (path.startsWith('http')) return path;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    // Attempt to strip /api/v1 if it exists, to get the root base URL for uploads
    // This depends on how the backend serves static files. 
    // Based on server.js: app.use(express.static(path.join(__dirname, 'public')));
    // And usually uploads are in public/uploads.
    // Converting http://localhost:5000/api/v1 -> http://localhost:5000

    const rootUrl = baseUrl.replace(/\/api\/v1\/?$/, '');

    // Ensure path doesn't start with slash to avoid double slashes if we append
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    return `${rootUrl}/uploads/${cleanPath}`;
}
