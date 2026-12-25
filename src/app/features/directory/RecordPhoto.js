import { useEffect, useRef, useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import api from "app/shared/services/httpService";

export default function RecordPhoto({ type, id, hasPhoto, onChange }) {
  const input = useRef(null);
  const [url, setUrl] = useState(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = `/library-records/${type}/${id}/photo`;

  useEffect(() => {
    let active = true;
    let objectUrl;
    setUrl(null);
    if (hasPhoto) {
      api.get(path, { responseType: "blob" }).then(({ data }) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(data);
        setUrl(objectUrl);
      }).catch((error) => {
        if (active) setError(error.message);
      });
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, hasPhoto, revision]);

  async function update(photo) {
    setBusy(true);
    setError("");
    try {
      if (photo) {
        await api.put(path, photo, { headers: { "Content-Type": photo.type } });
        setRevision((value) => value + 1);
      } else {
        await api.delete(path);
      }
      onChange(Boolean(photo));
      if (input.current) input.current.value = "";
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack spacing={1} alignItems="flex-start">
      <Typography component="h3">Record photo</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {url && <img src={url} alt="Person on this library record" width={120} height={120} style={{ objectFit: "cover" }} />}
      <input className="ui-field-file" ref={input} type="file" aria-label="Choose profile photo" accept="image/jpeg,image/png" disabled={busy} />
      <Button type="button" disabled={busy} onClick={() => {
        const photo = input.current?.files?.[0];
        if (!photo || photo.size > 512 * 1024 || !["image/png", "image/jpeg"].includes(photo.type)) {
          setError("Choose a PNG or JPEG photo up to 512 KB.");
          return;
        }
        update(photo);
      }}>Save photo</Button>
      {hasPhoto && <Button type="button" disabled={busy} onClick={() => update(null)}>Remove photo</Button>}
    </Stack>
  );
}
