import React from 'react';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

function TransportCard({ type, routeNumber, schedule, image, isSelected, onSelect }) {
  return (
    <Card 
      onClick={onSelect}
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        boxShadow: 3,
        cursor: 'pointer',
        border: isSelected ? '2px solid #2e7d32' : 'none',
        position: 'relative',
        transition: 'all 0.3s'
      }}
    >
      <CardMedia
        component="img"
        height="250"
        image={image}
        alt={`${type} №${routeNumber}`}
        sx={{ width: '100%', objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography gutterBottom variant="h5" component="div">
          {type} №{routeNumber}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Розклад: {schedule}
        </Typography>
        <Button 
          variant={isSelected ? 'contained' : 'outlined'} 
          color={isSelected ? 'success' : 'primary'} 
          onClick={(e) => {
             e.stopPropagation(); 
             onSelect();
          }}
          sx={{ mt: 'auto', alignSelf: 'flex-start' }}
        >
          {isSelected ? 'Вибрано' : 'Вибрати'}
        </Button>
      </CardContent>
      {isSelected && (
        <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'white', borderRadius: '50%', padding: '2px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <img src="/images/check_mark_1777405295628.png" alt="Selected" style={{ width: '30px', height: '30px' }} />
        </div>
      )}
    </Card>
  );
}

export default TransportCard;
