import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Typography, Grid, Card, CardContent, CardMedia, CardActionArea } from '@mui/material';
import FavoriteRoutes from './FavoriteRoutes';

const categoriesInfo = [
  { id: 'bus', name: 'Автобуси', type: 'Автобус', image: '/images/bus.jfif', description: 'Міські автобусні маршрути' },
  { id: 'tram', name: 'Трамваї', type: 'Трамвай', image: '/images/tram.jfif', description: 'Міські трамвайні маршрути' },
  { id: 'trolleybus', name: 'Тролейбуси', type: 'Тролейбус', image: '/images/images.jfif', description: 'Міські тролейбусні маршрути' }
];

function Categories({ favorites, allRoutes, onRemoveFavorite }) {
  const navigate = useNavigate();

  return (
    <Container sx={{ mt: 5, mb: 5 }}>
      <FavoriteRoutes
        favorites={favorites}
        allRoutes={allRoutes}
        onRemoveFavorite={onRemoveFavorite}
      />
      <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 'bold' }}>
        Категорії транспорту
      </Typography>
      <Grid container spacing={4} justifyContent="center">
        {categoriesInfo.map((cat) => (
          <Grid item xs={12} sm={6} md={4} key={cat.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column', 
                boxShadow: 3, 
                transition: '0.3s', 
                '&:hover': { transform: 'scale(1.05)' } 
              }}
            >
              <CardActionArea onClick={() => navigate(`/category/${cat.id}`)} sx={{ flexGrow: 1 }}>
                <CardMedia
                  component="img"
                  height="250"
                  image={cat.image}
                  alt={cat.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                    {cat.name}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {cat.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default Categories;
