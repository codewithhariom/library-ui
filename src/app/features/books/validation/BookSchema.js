import * as Yup from "yup";

export const BookSchema = Yup.object({
  barcode: Yup.string().required("Barcode is required"),
  title: Yup.string().required("Title is required"),
  level: Yup.string().nullable(),
  numberOfPages: Yup.number().nullable(),
  accessionNumber: Yup.string().nullable(),
  isbn: Yup.string().nullable(),
  subtitle: Yup.string().nullable(),
  language: Yup.string().nullable(),
  selfNumber: Yup.string().nullable(),
  almira: Yup.string().nullable(),
  classficationNumber: Yup.string().nullable(),
  subject: Yup.string().nullable(),
  edition: Yup.string().nullable(),
  price: Yup.number().nullable(),
  publisher: Yup.string().nullable(),
  author: Yup.string().nullable(),
  publicationDate: Yup.date().nullable(),
});
