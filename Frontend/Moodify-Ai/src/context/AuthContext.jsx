import {createContext, useState, useEffect} from 'react';
import {getCurrentUser,logoutUser} from '../features/authentication/services/auth.api.js';

const AuthContext = createContext();

export const AuthProvider = ({children})=>{

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(()=>{
        const checkUser = async()=>{
            try{
                const response = await getCurrentUser();
                setUser(response.user);
            } catch (error) {
                console.error('Error fetching user data:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }
        checkUser();
    },[]);

    const logout = async()=>{
        try{
            await logoutUser();
            setUser(null);
        } catch (error) {
            console.error('Error logging out:', error);
            throw error;
        }
    }
    return (
        <AuthContext.Provider value={{user,setUser,loading,setLoading,logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;