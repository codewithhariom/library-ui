import { postRequest } from "app/shared/services/httpService";
import { clearAuth, getAuth, setAccessToken, setRefreshToken } from "../hooks/useAuth";


export const userLogin= async ({email, password})=>{
    try{
        const response = await postRequest("/auth/login", { email, password });
        if (response && response?.success) {
            setAccessToken(response.token);
            setRefreshToken(response.refreshToken);
            return true;
        }else{
            return false;
        }
    }catch(err){
        throw err;
    }
}

export const userLogout= async ()=>{
    try{
        const {refreshToken}= getAuth()
        const resp= await postRequest("/auth/logout",{refreshToken})
        if (resp && resp?.success) {
            clearAuth()
            return true;
        }else{
            return false;
        }
    } catch(error){
        throw error;
    }
}