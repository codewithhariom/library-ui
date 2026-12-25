import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function BookDetailsPanel({ book, onClose }) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="selected-book-title">
      <DialogTitle id="selected-book-title">{book.title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{book.author}</Typography>
        {book.subtitle && <Typography sx={{ mt: 1 }}>{book.subtitle}</Typography>}
        <Typography sx={{ mt: 2 }}>{book.availableQuantity ?? 0} copies available</Typography>
        {book.numberOfPages != null && <Typography>{book.numberOfPages} pages</Typography>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button component={Link} to={`/books/${book._id}`} variant="contained">View catalog entry</Button>
      </DialogActions>
    </Dialog>
  );
}
