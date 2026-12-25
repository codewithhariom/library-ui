import { getRequest, postRequest } from "app/shared/services/httpService"

export const createBook = async (bookData) => {
    try{
        return await postRequest("/book", bookData)
    } catch(error){
        throw error;
    }
}

export const getBook = async () => {
    try{
        return await getRequest("/book")
    } catch(error){
        throw error;
    }
}