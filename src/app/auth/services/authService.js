import { postRequest } from "app/shared/services/httpService";
import { clearAuth, getAuth, setAccessToken, setRefreshToken } from "../hooks/useAuth";


export const userLogin= async ({email, password})=>{
    try{
        const response = await postRequest("/auth/login", { email, password });
        console.log("response auth login == ", response.data);
        if (response && response.data?.success) {
            setAccessToken(response?.data.token);
            setRefreshToken(response?.data.refreshToken);
        }
        return response;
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