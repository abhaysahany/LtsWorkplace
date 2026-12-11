import React, { useContext } from 'react'
import { AuthContext } from '../../services/Auth'
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export const IsAuthenticated = () => {
    const { user } = useContext(AuthContext);
    return user ? <Navigate to='/user/dashboard' replace /> : <Outlet />
}
