import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { isAdminUser } from '../config/admin';

function Header({ user, onLogout, cartItemCount = 0 }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div className="container-fluid px-3 px-lg-4">
        <Link className="navbar-brand" to="/">Міський Транспорт</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>Головна</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/about">Про нас</NavLink>
            </li>
            {user && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">
                  Кошик{cartItemCount > 0 ? ` (${cartItemCount})` : ''}
                </NavLink>
              </li>
            )}
            {user && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/tickets">Мої квитки</NavLink>
              </li>
            )}
            {user && isAdminUser(user) && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin">Адмін</NavLink>
              </li>
            )}
          </ul>
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-end">
            {!user && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/login">Вхід</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/register">Реєстрація</NavLink>
                </li>
              </>
            )}
            {user && (
              <li className="nav-item d-flex align-items-end ps-lg-2">
                <button
                  className="btn btn-outline-light btn-sm mt-1 mt-lg-2 mb-lg-1"
                  onClick={onLogout}
                  type="button"
                >
                  Вийти
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Header;
