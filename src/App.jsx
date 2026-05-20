import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Header from './components/Header';
import About from './pages/About';
import Transport from './components/Transport';
import Categories from './components/Categories';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminRoutes from './pages/AdminRoutes';
import MyTickets from './pages/MyTickets';
import Cart from './pages/Cart';
import { auth } from './firebase';
import { transportList } from './data/transportData';
import { isAdminUser } from './config/admin';
import { seedRoutesIfEmpty, subscribeRoutes } from './services/routesFirestore';
import { subscribeMyTickets, purchaseTicket } from './services/ticketsFirestore';
import { addFavorite, getFavorites, removeFavorite } from './utils/favorites';
import { addToCart, getCart } from './utils/ticketCart';

function App() {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const autoSeedAttempted = useRef(false);

  const displayRoutes = useMemo(() => {
    if (routes.length > 0) {
      return routes;
    }
    return transportList;
  }, [routes]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => String(f.id))),
    [favorites]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user?.uid) {
      setFavorites(getFavorites(user.uid));
      setCartItems(getCart(user.uid));
    } else {
      setFavorites([]);
      setCartItems([]);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.uid) {
      setTickets([]);
      setTicketsLoading(false);
      return undefined;
    }
    setTicketsLoading(true);
    const unsub = subscribeMyTickets(
      user.uid,
      (list) => {
        setTickets(list);
        setTicketsLoading(false);
      },
      (err) => {
        console.error(err);
        setTicketsLoading(false);
      }
    );
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user) {
      setRoutes([]);
      setRoutesLoading(false);
      autoSeedAttempted.current = false;
      return undefined;
    }

    setRoutesLoading(true);
    const unsubscribe = subscribeRoutes(
      async (list) => {
        setRoutes(list);
        setRoutesLoading(false);
        if (list.length === 0 && !autoSeedAttempted.current) {
          autoSeedAttempted.current = true;
          try {
            await seedRoutesIfEmpty(transportList);
          } catch (error) {
            console.error(error);
          }
        }
      },
      (error) => {
        console.error(error);
        setRoutesLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleAddFavorite = (route) => {
    if (!user?.uid) return;
    setFavorites(addFavorite(user.uid, route));
  };

  const handleRemoveFavorite = (routeId) => {
    if (!user?.uid) return;
    setFavorites(removeFavorite(user.uid, routeId));
  };

  const handleAddToCart = (route) => {
    if (!user?.uid) return;
    setCartItems(addToCart(user.uid, route));
  };

  if (isAuthLoading) {
    return <div className="container mt-4">Завантаження...</div>;
  }

  return (
    <BrowserRouter>
      <Header user={user} onLogout={handleLogout} cartItemCount={cartItems.length} />
      <Routes>
        <Route path="/login" element={<Login user={user} />} />
        <Route path="/register" element={<Register user={user} />} />
        <Route
          path="/"
          element={
            user ? (
              <Categories
                favorites={favorites}
                allRoutes={displayRoutes}
                onRemoveFavorite={handleRemoveFavorite}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/category/:typeId"
          element={
            user ? (
              routesLoading ? (
                <div className="container mt-4">Завантаження маршрутів...</div>
              ) : (
                <Transport
                  transportList={displayRoutes}
                  favoriteIds={favoriteIds}
                  onAddFavorite={handleAddFavorite}
                  onRemoveFavorite={handleRemoveFavorite}
                  onAddToCart={handleAddToCart}
                />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/cart"
          element={
            user ? (
              <Cart cartItems={cartItems} userId={user.uid} onCartChange={setCartItems} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/tickets"
          element={
            user ? (
              <MyTickets tickets={tickets} loading={ticketsLoading} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/about"
          element={user ? <About /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/admin"
          element={
            user ? (
              isAdminUser(user) ? (
                <AdminRoutes routes={routes} user={user} loading={routesLoading} />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
