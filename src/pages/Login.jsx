import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { Link, Navigate } from 'react-router-dom';
import { auth } from '../firebase';

function Login({ user }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (firebaseError) {
      setError(firebaseError.message || 'Не вдалося увійти.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsGoogleSubmitting(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await signInWithPopup(auth, provider);
    } catch (firebaseError) {
      setError(firebaseError.message || 'Не вдалося увійти через Google.');
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 480 }}>
      <h2 className="mb-3">Вхід</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="form-control"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="login-password">Пароль</label>
          <input
            id="login-password"
            className="form-control"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Входимо...' : 'Увійти'}
        </button>
      </form>
      <button
        className="btn btn-outline-dark w-100 mt-3"
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleSubmitting}
      >
        {isGoogleSubmitting ? 'Підключаємо Google...' : 'Увійти через Google'}
      </button>

      <p className="mt-3 mb-0">
        Немає акаунта? <Link to="/register">Зареєструватися</Link>
      </p>
    </div>
  );
}

export default Login;
