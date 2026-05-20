import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Paper, Typography } from '@mui/material';

const typeToCategory = {
  Автобус: 'bus',
  Трамвай: 'tram',
  Тролейбус: 'trolleybus'
};

function enrichFavorite(fav, allRoutes) {
  const live = allRoutes.find((r) => String(r.id) === String(fav.id));
  if (!live) {
    return fav;
  }
  return { ...fav, ...live };
}

function FavoriteRoutes({ favorites, allRoutes, onRemoveFavorite }) {
  const navigate = useNavigate();
  const enriched = favorites.map((f) => enrichFavorite(f, allRoutes));

  if (!favorites?.length) {
    return (
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1.5 }}>
          Обрані маршрути
        </Typography>
        <Typography color="text.secondary">
          Додайте маршрути в обране на сторінці категорії — розгорніть маршрут і натисніть «Додати в обране».
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1.5 }}>
        Обрані маршрути
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {enriched.map((route, index) => {
          const cat = typeToCategory[route.type];
          return (
            <Box
              key={route.id}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 2,
                pb: 2,
                borderBottom: index < enriched.length - 1 ? '1px solid' : 'none',
                borderColor: 'divider'
              }}
            >
              <Box sx={{ flex: '1 1 220px' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  {route.type} №{route.routeNumber}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {route.schedule ? `Розклад: ${route.schedule}` : 'Розклад уточнюється'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {cat && (
                  <Button size="small" variant="outlined" onClick={() => navigate(`/category/${cat}`)}>
                    До категорії
                  </Button>
                )}
                <Button size="small" color="error" variant="outlined" onClick={() => onRemoveFavorite(route.id)}>
                  Прибрати з обраного
                </Button>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}

export default FavoriteRoutes;
