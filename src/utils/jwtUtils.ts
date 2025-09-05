import { jwtDecode } from 'jwt-decode';

export interface UserInfo {
    name?: string;
    email?: string;
}

export function decodeJwt(token: string): UserInfo | null {
    try {
        const decoded = jwtDecode<UserInfo>(token);
        return decoded;
    } catch (error) {
        console.error('Invalid token:', error);
        return null;
    }
}

export function isTokenExpired(token: string): boolean {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000); // seconds
        return payload.exp < currentTime;
    } catch {
        return true; // If decoding fails, assume token is invalid/expired
    }
};
