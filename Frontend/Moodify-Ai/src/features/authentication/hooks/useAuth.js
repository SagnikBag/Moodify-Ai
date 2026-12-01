import {useState, useEffect} from 'react';
import {getCurrentUser} from '../services/auth.api.js';

function useAuth(){
    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(()=>{

        const checkUser = async()=>{
            try{
                const currentUser = await getCurrentUser();
                setUser(currentUser.user);
                
            }
            catch(error){
                setUser(null);
               
            }finally{
                setLoading(false)
            }
        }

        checkUser();
    },[])

    return {
        user,
        loading,
        setUser,
        isAuthenticated: !!user
    };

}

export default useAuth;