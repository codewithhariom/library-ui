import { deleteRequest, getRequest, postRequest, putRequest } from "app/shared/services/httpService"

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
export async function getBookById(id) {
  return (await getRequest(`/book/${id}`)).data;
}
export const updateBook = (id, values) => putRequest(`/book/${id}`, values);
export const deleteBook = (id) => deleteRequest(`/book/${id}`);
