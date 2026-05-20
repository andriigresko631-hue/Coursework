import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Link, Navigate } from 'react-router-dom';
import { auth } from '../firebase';

function Register({ user }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Паролі не співпадають.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (firebaseError) {
      setError(firebaseError.message || 'Не вдалося створити акаунт.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 480 }}>
      <h2 className="mb-3">Реєстрація</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="register-email">Email</label>
          <input
            id="register-email"
            className="form-control"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="register-password">Пароль</label>
          <input
            id="register-password"
            className="form-control"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="register-confirm-password">Підтвердження пароля</label>
          <input
            id="register-confirm-password"
            className="form-control"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={6}
            required
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <button className="btn btn-success w-100" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Створюємо акаунт...' : 'Зареєструватися'}
        </button>
      </form>

      <p className="mt-3 mb-0">
        Вже маєте акаунт? <Link to="/login">Увійти</Link>
      </p>
    </div>
  );
}

export default Register;
