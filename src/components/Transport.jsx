import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  Divider,
  Snackbar,
  Alert
} from '@mui/material';
import {
  computeLiveSchedule,
  getSoonestDepartureDetails,
  getSoonestDepartureMinuteForSort
} from '../utils/scheduleLive';

const typeMapping = {
  bus: { type: 'Автобус', title: 'Автобуси' },
  tram: { type: 'Трамвай', title: 'Трамваї' },
  trolleybus: { type: 'Тролейбус', title: 'Тролейбуси' }
};

function Transport({ transportList, favoriteIds, onAddFavorite, onRemoveFavorite, onAddToCart }) {
  const { typeId } = useParams();
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [durationFilter, setDurationFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('default');
  const [nowTick, setNowTick] = useState(() => new Date());
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const categoryInfo = typeMapping[typeId];

  const idKey = (id) => String(id);

  const isFav = (id) => favoriteIds.has(idKey(id));

  const visibleTransports = useMemo(() => {
    if (!categoryInfo) {
      return [];
    }
    const filteredTransports = transportList.filter((item) => item.type === categoryInfo.type);
    const filtered = filteredTransports.filter((item) => {
      const text = `${item.routeNumber} ${(item.places || []).join(' ')}`.toLowerCase();
      const searchMatch = text.includes(searchValue.trim().toLowerCase());

      if (durationFilter === 'all') {
        return searchMatch;
      }

      const durationMinutes = parseInt(item.departures?.duration, 10);
      if (Number.isNaN(durationMinutes)) {
        return false;
      }

      if (durationFilter === 'short') {
        return searchMatch && durationMinutes <= 40;
      }

      if (durationFilter === 'medium') {
        return searchMatch && durationMinutes > 40 && durationMinutes <= 60;
      }

      return searchMatch && durationMinutes > 60;
    });

    const byRouteNumber = (a, b) =>
      String(a.routeNumber).localeCompare(String(b.routeNumber), 'uk', { numeric: true });

    if (sortOrder === 'soonest') {
      const t = nowTick.getTime();
      return [...filtered].sort((a, b) => {
        const ka = getSoonestDepartureMinuteForSort(a, new Date(t));
        const kb = getSoonestDepartureMinuteForSort(b, new Date(t));
        if (ka !== kb) {
          return ka - kb;
        }
        return byRouteNumber(a, b);
      });
    }

    return [...filtered].sort(byRouteNumber);
  }, [categoryInfo, transportList, searchValue, durationFilter, sortOrder, nowTick]);

  if (!categoryInfo) {
    return (
      <Container sx={{ mt: 5, mb: 5, textAlign: 'center' }}>
        <Typography variant="h5">Категорію не знайдено</Typography>
        <Button variant="contained" onClick={() => navigate('/')} sx={{ mt: 3 }}>
          На головну
        </Button>
      </Container>
    );
  }

  const toggleExpand = (id) => {
    const key = idKey(id);
    setExpandedId((prev) => (prev === key ? null : key));
  };

  return (
    <Container sx={{ mt: 5, mb: 5, maxWidth: '800px !important' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          variant="outlined"
          onClick={() => navigate('/')}
          sx={{ mr: 3, fontWeight: 'bold' }}
        >
          &larr; Назад
        </Button>
        <Typography variant="h4" component="h1" sx={{ margin: 0, fontWeight: 'bold' }}>
          {categoryInfo.title}
        </Typography>
      </Box>

      <Paper elevation={3}>
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid #e0e0e0',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
            gap: 2
          }}
        >
          <TextField
            label="Пошук за № маршруту або зупинкою"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="duration-filter-label">Фільтрація за часом</InputLabel>
            <Select
              labelId="duration-filter-label"
              value={durationFilter}
              label="Фільтрація за часом"
              onChange={(event) => setDurationFilter(event.target.value)}
            >
              <MenuItem value="all">Усі маршрути</MenuItem>
              <MenuItem value="short">До 40 хв</MenuItem>
              <MenuItem value="medium">41-60 хв</MenuItem>
              <MenuItem value="long">Понад 60 хв</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel id="sort-order-label">Сортування</InputLabel>
            <Select
              labelId="sort-order-label"
              value={sortOrder}
              label="Сортування"
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <MenuItem value="default">За номером маршруту</MenuItem>
              <MenuItem value="soonest">Найшвидше відправлення (від поточного часу)</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
          {visibleTransports.map((item, index) => {
            const open = expandedId === idKey(item.id);
            const live = computeLiveSchedule(item, nowTick, 5);
            const firstStop = item.places?.[0] || 'початок';
            const lastStop = item.places?.length ? item.places[item.places.length - 1] : 'кінець';
            const soonestForBuy = getSoonestDepartureDetails(item, nowTick);
            return (
              <React.Fragment key={item.id}>
                <ListItem
                  disablePadding
                  alignItems="flex-start"
                  sx={{
                    flexDirection: 'column',
                    borderBottom: index !== visibleTransports.length - 1 ? '1px solid #e0e0e0' : 'none'
                  }}
                >
                  <ListItemButton
                    onClick={() => toggleExpand(item.id)}
                    sx={{ py: 2, width: '100%', alignItems: 'flex-start' }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="h6" component="span" sx={{ fontWeight: 'medium' }}>
                            Маршрут №{item.routeNumber}
                          </Typography>
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              display: 'inline-block',
                              transform: open ? 'rotate(90deg)' : 'none',
                              transition: 'transform 0.2s'
                            }}
                          >
                            ▸
                          </Typography>
                          {isFav(item.id) && (
                            <Typography component="span" variant="caption" color="primary.main">
                              у обраному
                            </Typography>
                          )}
                        </Box>
                      }
                      secondary={
                        <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                          <Typography variant="body2" component="span" display="block">
                            <strong>Розклад руху:</strong> {item.schedule}
                            {!open && item.places?.length ? (
                              <span>
                                {' '}
                                · {item.places.slice(0, 2).join(' → ')}
                                {item.places.length > 2 ? '…' : ''}
                              </span>
                            ) : null}
                          </Typography>
                          {!open && soonestForBuy && (
                            <Typography variant="body2" component="span" display="block" sx={{ mt: 0.5 }} color="primary.main">
                              <strong>Найближче відправлення:</strong> {soonestForBuy.kind === 'forward' ? `з «${firstStop}»` : `з «${lastStop}»`}{' '}
                              о {soonestForBuy.slot.departureTime} → приб. {soonestForBuy.slot.arrivalTime}
                            </Typography>
                          )}
                          {!open && live.message && (
                            <Typography variant="caption" component="span" display="block" color="text.secondary">
                              {live.message}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </ListItemButton>
                  <Collapse in={open} timeout="auto" unmountOnExit sx={{ width: '100%' }}>
                    <Box sx={{ px: 2, pb: 2, pt: 0, bgcolor: 'action.hover' }}>
                      <Typography variant="subtitle2" sx={{ mt: 1, mb: 0.5 }}>
                        Зупинки по маршруту
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        {item.places?.length ? item.places.join(' → ') : 'Дані відсутні'}
                      </Typography>
                      {item.departures && (
                        <>
                          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Зараз: <strong>{live.currentTimeLabel}</strong>
                            {live.inService ? ' (рух за розкладом)' : ''}
                          </Typography>
                          {live.message && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {live.message}
                            </Typography>
                          )}
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Час у дорозі:</strong> {item.departures.duration} — прибуття на кінцеву
                            рахується як відправлення + цей час.
                          </Typography>
                          <Typography variant="subtitle2" sx={{ mt: 1, mb: 0.5 }}>
                            Найближчі відправлення з «{firstStop}» → прибуття на «{lastStop}»
                          </Typography>
                          {live.fromTerminusA.length > 0 ? (
                            live.fromTerminusA.map((row) => (
                              <Typography key={`a-${row.departureTime}`} variant="body2" display="block">
                                Відпр. <strong>{row.departureTime}</strong> → приб.{' '}
                                <strong>{row.arrivalTime}</strong>
                              </Typography>
                            ))
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Немає рейсів у залишку робочого дня.
                            </Typography>
                          )}
                          <Typography variant="subtitle2" sx={{ mt: 1.5, mb: 0.5 }}>
                            Найближчі відправлення з «{lastStop}» (зворотний напрям)
                          </Typography>
                          {live.fromTerminusB.length > 0 ? (
                            live.fromTerminusB.map((row) => (
                              <Typography key={`b-${row.departureTime}`} variant="body2" display="block">
                                Відпр. <strong>{row.departureTime}</strong> → приб. на початкову орієнтовно{' '}
                                <strong>{row.arrivalTime}</strong>
                              </Typography>
                            ))
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Немає рейсів у залишку робочого дня.
                            </Typography>
                          )}
                          <Typography variant="caption" display="block" sx={{ mt: 1.5 }} color="text.secondary">
                            Довідково (шаблон інтервалів): початок — {item.departures.start}; кінцева —{' '}
                            {item.departures.end}
                          </Typography>
                        </>
                      )}
                      <Divider sx={{ my: 1.5 }} />
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                        {isFav(item.id) ? (
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => onRemoveFavorite(item.id)}
                          >
                            Прибрати з обраного
                          </Button>
                        ) : (
                          <Button variant="contained" size="small" onClick={() => onAddFavorite(item)}>
                            Додати в обране
                          </Button>
                        )}
                        {onAddToCart && (
                          <Button
                            variant="contained"
                            color="secondary"
                            size="small"
                            disabled={!soonestForBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart(item);
                              setSnackbar({
                                open: true,
                                message: 'Квиток додано в кошик. Оформіть покупку у розділі «Кошик».',
                                severity: 'info'
                              });
                            }}
                          >
                            Додати квиток у кошик
                          </Button>
                        )}
                      </Box>
                      {onAddToCart && !soonestForBuy && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                          Квиток недоступний: немає найближчого відправлення за розкладом.
                        </Typography>
                      )}
                    </Box>
                  </Collapse>
                </ListItem>
              </React.Fragment>
            );
          })}
          {visibleTransports.length === 0 && (
            <ListItem>
              <ListItemText primary="Маршрутів за вашим запитом не знайдено." />
            </ListItem>
          )}
        </List>
      </Paper>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Transport;
