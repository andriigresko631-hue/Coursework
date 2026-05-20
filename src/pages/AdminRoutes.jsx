import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { deleteRoute, nextRouteId, saveRoute, seedRoutesIfEmpty } from '../services/routesFirestore';
import { transportList as defaultTransportList } from '../data/transportData';

const TYPES = ['Автобус', 'Трамвай', 'Тролейбус'];

const emptyForm = () => ({
  id: null,
  type: 'Автобус',
  routeNumber: '',
  schedule: '',
  image: '/images/bus.jfif',
  placesText: '',
  duration: '',
  departStart: '',
  departEnd: ''
});

function routeToForm(route) {
  return {
    id: route.id,
    type: route.type,
    routeNumber: String(route.routeNumber),
    schedule: route.schedule || '',
    image: route.image || '/images/bus.jfif',
    placesText: Array.isArray(route.places) ? route.places.join('\n') : '',
    duration: route.departures?.duration || '',
    departStart: route.departures?.start || '',
    departEnd: route.departures?.end || ''
  };
}

function formToRoute(form, existingRoutes) {
  const places = form.placesText
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
  const id = form.id ?? nextRouteId(existingRoutes);
  const imageByType =
    form.type === 'Трамвай'
      ? '/images/tram.jfif'
      : form.type === 'Тролейбус'
        ? '/images/images.jfif'
        : '/images/bus.jfif';
  return {
    id,
    type: form.type,
    routeNumber: form.routeNumber.trim(),
    schedule: form.schedule.trim(),
    image: form.image.trim() || imageByType,
    places,
    departures: {
      duration: form.duration.trim(),
      start: form.departStart.trim(),
      end: form.departEnd.trim()
    }
  };
}

function AdminRoutes({ routes, user, loading }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const sorted = useMemo(() => [...routes], [routes]);

  const openCreate = () => {
    setError('');
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (route) => {
    setError('');
    setForm(routeToForm(route));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setError('');
    if (!form.routeNumber.trim()) {
      setError('Вкажіть номер маршруту.');
      return;
    }
    setBusy(true);
    try {
      const payload = formToRoute(form, routes);
      await saveRoute(payload);
      setDialogOpen(false);
    } catch (e) {
      setError(e.message || 'Не вдалося зберегти.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (route) => {
    if (!window.confirm(`Видалити маршрут №${route.routeNumber} (${route.type})?`)) {
      return;
    }
    setBusy(true);
    try {
      await deleteRoute(route.id);
    } catch (e) {
      setError(e.message || 'Не вдалося видалити.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setSeedMessage('');
    setBusy(true);
    try {
      const did = await seedRoutesIfEmpty(defaultTransportList);
      setSeedMessage(did ? 'Початкові маршрути завантажено.' : 'Колекція вже містить маршрути.');
    } catch (e) {
      setSeedMessage(e.message || 'Помилка завантаження.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 6, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
        Адміністрування маршрутів
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Користувач: {user?.email}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {seedMessage && (
        <Alert severity="info" sx={{ mb: 2 }} onClose={() => setSeedMessage('')}>
          {seedMessage}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Button variant="contained" onClick={openCreate} disabled={busy}>
          Додати маршрут
        </Button>
        <Button variant="outlined" onClick={handleSeed} disabled={busy}>
          Завантажити початкові маршрути (якщо порожньо)
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Тип</TableCell>
              <TableCell>№</TableCell>
              <TableCell>Розклад</TableCell>
              <TableCell>Зупинки</TableCell>
              <TableCell align="right">Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.routeNumber}</TableCell>
                <TableCell>{row.schedule}</TableCell>
                <TableCell sx={{ maxWidth: 360 }}>
                  {(row.places || []).join(' → ')}
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => openEdit(row)} disabled={busy} sx={{ mr: 1 }}>
                    Редагувати
                  </Button>
                  <Button size="small" color="error" onClick={() => handleDelete(row)} disabled={busy}>
                    Видалити
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {sorted.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  Немає маршрутів у базі. Натисніть «Завантажити початкові маршрути» або додайте вручну.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => !busy && setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{form.id != null ? 'Редагування маршруту' : 'Новий маршрут'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <FormControl fullWidth>
            <InputLabel id="admin-type-label">Тип транспорту</InputLabel>
            <Select
              labelId="admin-type-label"
              label="Тип транспорту"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              {TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Номер маршруту"
            value={form.routeNumber}
            onChange={(e) => setForm((f) => ({ ...f, routeNumber: e.target.value }))}
            fullWidth
          />
          <TextField
            label="Розклад (наприклад 06:00 - 22:00)"
            value={form.schedule}
            onChange={(e) => setForm((f) => ({ ...f, schedule: e.target.value }))}
            fullWidth
          />
          <TextField
            label="URL зображення"
            value={form.image}
            onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
            fullWidth
            helperText="За замовчуванням підставляється зображення за типом, якщо залишити типовий шлях."
          />
          <TextField
            label="Зупинки (кожна з нового рядка або через кому)"
            value={form.placesText}
            onChange={(e) => setForm((f) => ({ ...f, placesText: e.target.value }))}
            fullWidth
            multiline
            minRows={4}
          />
          <TextField
            label="Час у дорозі (наприклад 40 хв)"
            value={form.duration}
            onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
            fullWidth
          />
          <TextField
            label="Відправлення (початкова)"
            value={form.departStart}
            onChange={(e) => setForm((f) => ({ ...f, departStart: e.target.value }))}
            fullWidth
          />
          <TextField
            label="Відправлення (кінцева)"
            value={form.departEnd}
            onChange={(e) => setForm((f) => ({ ...f, departEnd: e.target.value }))}
            fullWidth
          />
          {error && (
            <Alert severity="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={busy}>
            Скасувати
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={busy}>
            Зберегти
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default AdminRoutes;
