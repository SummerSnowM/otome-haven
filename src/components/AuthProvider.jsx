import { useUser } from "@clerk/react";
import {AuthContext} from '../contexts/AuthContext';

export function AuthProvider({ children }) {
    const { isLoaded, user } = useUser();
    const value = { currentUser: user, loading: !isLoaded };

    return (
        <AuthContext.Provider value={value}>
            {isLoaded ? children : null}
        </AuthContext.Provider>
    )
}