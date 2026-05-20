import React from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress
} from '@mui/material';

function formatPurchasedAt(value) {
  if (!value) {
    return '—';
  }
  try {
    const d = value.toDate ? value.toDate() : new Date(value);
    return d.toLocaleString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '—';
  }
}

function MyTickets({ tickets, loading }) {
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
        Мої квитки
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Оплачені квитки зберігаються в Firebase (Firestore). Видалення не передбачено.
      </Typography>

      {!tickets?.length ? (
        <Paper sx={{ p: 3 }}>
          <Typography>
            У вас ще немає куплених квитків. Додайте маршрути в кошик і натисніть «Оформити покупку» на сторінці «Кошик».
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Дата покупки</TableCell>
                <TableCell>Маршрут</TableCell>
                <TableCell>Відправлення</TableCell>
                <TableCell>Прибуття (орієнт.)</TableCell>
                <TableCell>Маршрут слідування</TableCell>
                <TableCell align="right">Ціна</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tickets.map((t) => (
                <TableRow key={t.firestoreId}>
                  <TableCell>{formatPurchasedAt(t.purchasedAt)}</TableCell>
                  <TableCell>
                    {t.transportType} №{t.routeNumber}
                  </TableCell>
                  <TableCell>{t.departureTime}</TableCell>
                  <TableCell>{t.arrivalTime}</TableCell>
                  <TableCell>
                    {t.fromStop} → {t.toStop}
                  </TableCell>
                  <TableCell align="right">{t.priceUah} ₴</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
}

export default MyTickets;
