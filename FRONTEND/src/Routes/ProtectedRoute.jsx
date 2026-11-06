import React from 'react'
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({children, role}) => {
    const token = localStorage.getItem("token");

    if(!token){
        return <Navigate to='/signIn' replace/>;
    }

    if (role) {
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (user?.role !== role) {
            const fallback =
                user?.role === "donor" || user?.role === "receiver"
                    ? "/dashboard"
                    : "/signIn";

            return <Navigate to={fallback} replace/>;
        }
    }

    return children;
};

export default ProtectedRoute