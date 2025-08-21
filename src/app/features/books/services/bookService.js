import { postRequest } from "app/shared/services/httpService"

export const createBook = async (bookData) => {
    try{
        return await postRequest("/book", bookData)
    } catch(error){
        console.error("Error creating book: ", error);
    }
}