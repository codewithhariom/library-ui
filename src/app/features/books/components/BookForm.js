import React, { useState } from "react";
import "./BookForm.css";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { TextField, Box, Typography, Grid, Autocomplete } from "@mui/material";
import { BookSchema } from "../validation/BookSchema";
import Button from "app/shared/components/Button";
import { useNavigate } from "react-router-dom";

export default function BookForm({ onSubmit }) {
    const { register, handleSubmit, control, formState: { errors }, reset } = useForm({
        resolver: yupResolver(BookSchema),
    });

    const [subjects, setSubjects] = useState(["Science", "Math", "History"]);
    const [publishers, setPublishers] = useState(["Pearson", "Oxford", "McGraw Hill"]);
    const [authors, setAuthors] = useState(["John Doe", "Jane Smith", "Mark Johnson"]);
    const [languages, setLanguages] = useState(["English", "Hindi", "French"]);
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAddOption = (value, list, setList) => {
        if (value && !list.includes(value)) {
            setList([...list, value]);
        }
    };

    const submitHandler = async (data) => {
        setIsSubmitting(true);
        setTimeout(async () => {
            await onSubmit(data);
        reset();
        setIsSubmitting(false);
          },
    2000)
    };

    return (
        <Box component="form" onSubmit={handleSubmit(submitHandler)}>
            <Typography variant="h6" mb={2}>
                <Button className={"back-btn"} onClick={() => navigate(-1)}><i className="fas fa-arrow-left"></i></Button>
                &nbsp; Book Details
            </Typography>

            <Grid container spacing={2}>
                {/* Barcode */}
                <Grid size={4} xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Barcode *"
                        {...register("barcode")}
                        error={!!errors.barcode}
                        helperText={errors.barcode?.message}
                    />
                </Grid>

                {/* Title */}
                <Grid item size={4} xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Title *"
                        {...register("title")}
                        error={!!errors.title}
                        helperText={errors.title?.message}
                    />
                </Grid>

                <Grid item xs={12} sm={4} size={4}>
                    <Controller
                        name="subject"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                freeSolo
                                options={subjects}
                                onChange={(e, value) => {
                                    handleAddOption(value, subjects, setSubjects);
                                    field.onChange(value);
                                }}
                                renderInput={(params) => <TextField {...params} label="Subject" />}
                            />
                        )}
                    />
                </Grid>

                {/* Publisher Dropdown */}
                <Grid item xs={12} sm={4} size={4}>
                    <Controller
                        name="publisher"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                freeSolo
                                options={publishers}
                                onChange={(e, value) => {
                                    handleAddOption(value, publishers, setPublishers);
                                    field.onChange(value);
                                }}
                                renderInput={(params) => <TextField {...params} label="Publisher" />}
                            />
                        )}
                    />
                </Grid>

                {/* Author Dropdown */}
                <Grid item xs={12} sm={6} size={4}>
                    <Controller
                        name="author"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                freeSolo
                                options={authors}
                                onChange={(e, value) => {
                                    handleAddOption(value, authors, setAuthors);
                                    field.onChange(value);
                                }}
                                renderInput={(params) => <TextField {...params} label="Author" />}
                            />
                        )}
                    />
                </Grid>

                {/* Language Dropdown */}
                <Grid item xs={12} sm={4} size={4}>
                    <Controller
                        name="language"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                freeSolo
                                options={languages}
                                onChange={(e, value) => {
                                    handleAddOption(value, languages, setLanguages);
                                    field.onChange(value);
                                }}
                                renderInput={(params) => <TextField {...params} label="Language" />}
                            />
                        )}
                    />
                </Grid>

                {/* Other fields */}
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Number of Pages" type="number" {...register("numberOfPages")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Accession Number" {...register("accessionNumber")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="ISBN" {...register("isbn")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Subtitle" {...register("subtitle")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Self Number" {...register("selfNumber")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Almira" {...register("almira")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Classification Number" {...register("classficationNumber")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Edition" {...register("edition")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField fullWidth label="Price" type="number" {...register("price")} />
                </Grid>
                <Grid item xs={12} sm={4} size={3}>
                    <TextField
                        fullWidth
                        label="Publication Date"
                        type="date"
                        {...register("publicationDate")}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
            </Grid>

            <Box mt={3}>
                <Button variant={"contained"} type={"submit"} style={{ padding: "10px 20px", fontSize: "16px" }} className={"primary-button"} disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
            </Box>
        </Box>
    );
}
