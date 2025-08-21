import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  TextField,
  Box,
  Typography,
  Grid,
  Autocomplete,
  Container,
  Paper,
  Divider,
  Chip,
  Button
} from "@mui/material";
import { BookSchema } from "../validation/BookSchema";
import { useNavigate } from "react-router-dom";

export default function BookForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(BookSchema),
  });

  const [subjects, setSubjects] = useState(["Science", "Math", "History"]);
  const [publishers, setPublishers] = useState(["Pearson", "Oxford", "McGraw Hill"]);
  const [authors, setAuthors] = useState(["John Doe", "Jane Smith", "Mark Johnson"]);
  const [languages, setLanguages] = useState(["English", "Hindi", "French"]);
  const [titles, setBookTittle] = useState(["MODERN BOTANY", "BIOLOGY", "PRANI-VIGYAN"]);

  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddOption = (value, list, setList) => {
    if (value && !list.includes(value)) {
      setList([...list, value]);
    }
  };

  const submitHandler = async (data) => {
    setIsSubmitting(true);
    await onSubmit(data);
    reset();
    navigate("/books");
    setIsSubmitting(false);
  };

  return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h5" fontWeight={700}>
            <Button onClick={() => navigate(-1)} startIcon={<i className="fas fa-arrow-left"></i>}>
              Back
            </Button>
            &nbsp; Book Entry
          </Typography>
          <Chip label="Book" variant="outlined" />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box component="form" noValidate onSubmit={handleSubmit(submitHandler)}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} size={4}>
              <TextField
                fullWidth
                label="Barcode *"
                {...register("barcode")}
                error={!!errors.barcode}
                helperText={errors.barcode?.message || " "}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4} size={4}>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={titles}
                    onChange={(e, value) => {
                      handleAddOption(value, titles, setBookTittle);
                      field.onChange(value);
                    }}
                    renderInput={(params) => <TextField {...params} label="Title" />}
                  />
                )}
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

            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Number of Pages" type="number" {...register("numberOfPages")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Accession Number" {...register("accessionNumber")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="ISBN" {...register("isbn")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Subtitle" {...register("subtitle")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Self Number" {...register("selfNumber")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Almira" {...register("almira")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Classification Number" {...register("classficationNumber")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Edition" {...register("edition")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField fullWidth label="Price" type="number" {...register("price")} />
            </Grid>
            <Grid item xs={12} sm={4} size={4}>
              <TextField
                fullWidth
                label="Publication Date"
                type="date"
                {...register("publicationDate")}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          <Box mt={3} display="flex" gap={2}>
            <Button
              variant="contained"
              type="submit"
              disabled={isSubmitting}
              sx={{ px: 3, py: 1.2, fontSize: "16px" }}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
  );
}
