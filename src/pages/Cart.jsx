import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { Link } from 'react-router-dom';
import { TICKET_PRICE_UAH, purchaseTicket } from '../services/ticketsFirestore';
import { clearCart, removeFromCart } from '../utils/ticketCart';

function Cart({ cartItems, userId, onCartChange }) {
  const [busy, setBusy] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const total = (cartItems?.length || 0) * TICKET_PRICE_UAH;

  const handleRemove = (cartItemId) => {
    if (!userId) return;
    onCartChange(removeFromCart(userId, cartItemId));
  };

  const handleCheckout = async () => {
    if (!userId || !cartItems?.length) return;
    setBusy(true);
    try {
      for (const row of cartItems) {
        await purchaseTicket(userId, row.route, new Date());
      }
      clearCart(userId);
      onCartChange([]);
      setSnackbar({
        open: true,
        message: `Оформлено ${cartItems.length} квиток на суму ${total} ₴. Переглянути у «Мої квитки».`,
        severity: 'success'
      });
    } catch (e) {
      setSnackbar({
        open: true,
        message: e.message || 'Помилка оформлення.',
        severity: 'error'
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
        Кошик квитків
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Додайте маршрути з категорії («У кошик»). Тут можна прибрати позиції або оформити покупку — квитки збережуться у Firebase.
      </Typography>

      {!cartItems?.length ? (
        <Paper sx={{ p: 3 }}>
          <Typography sx={{ mb: 2 }}>Кошик порожній.</Typography>
          <Button component={Link} to="/" variant="contained">
            На головну
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Маршрут</TableCell>
                  <TableCell>Розклад руху</TableCell>
                  <TableCell align="right">Ціна</TableCell>
                  <TableCell align="right">Дія</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cartItems.map((row) => (
                  <TableRow key={row.cartItemId}>
                    <TableCell>
                      {row.route.type} №{row.route.routeNumber}
                    </TableCell>
                    <TableCell>{row.route.schedule}</TableCell>
                    <TableCell align="right">{TICKET_PRICE_UAH} ₴</TableCell>
                    <TableCell align="right">
                      <Button size="small" color="error" onClick={() => handleRemove(row.cartItemId)}>
                        Видалити
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
            <Typography variant="h6">
              Разом: <strong>{total} ₴</strong> ({cartItems.length} шт.)
            </Typography>
            <Button variant="contained" color="success" disabled={busy} onClick={handleCheckout}>
              {busy ? 'Оформлення…' : 'Оформити покупку'}
            </Button>
          </Box>
        </>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={8000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Cart;
