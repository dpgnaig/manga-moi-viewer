import type { JSX } from 'react';
import { Navigate } from 'react-router-dom';
import { isTokenExpired } from '../utils/jwtUtils';

interface Props {
    children: JSX.Element;
}

export default function PrivateRoute({ children }: Props) {
    const token = localStorage.getItem('token');
    if (token && isTokenExpired(token)) {
        localStorage.removeItem('token');
        return <Navigate to="/" replace />;
    } else {
        return children;
    }
}
