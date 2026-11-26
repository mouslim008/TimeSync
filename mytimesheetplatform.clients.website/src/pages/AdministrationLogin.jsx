import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiLateral from '../apiLateral';

export default function AdministrationLogin() {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!login.trim() || !password.trim()) {
      setError('Login and password are required');
      return;
    }

    setLoading(true);
    
    // Strict restriction: Only admin@gmail.com can use this portal
    if (login.toLowerCase() !== 'admin@gmail.com') {
      setError('Access Denied: This portal is reserved for the primary system administrator.');
      setLoading(false);
      return;
    }

    try {
      const loginBody = {
        languageCode: 'en',
        callingChannelCode: 'Web',
        callerId: login,
        email: login,
        password: password
      };
      const res = await apiLateral.post('/Auth/login', loginBody);
      
      const data = res.data;
      if (data.isSuccess === false || data.IsSuccess === false) {
        setError(data.warningMessage || data.WarningMessage || 'Authentication failed');
        setLoading(false);
        return;
      }

      const token = data.accessToken || data.AccessToken || data.token;
      if (!token) {
        setError('Invalid login response: No token received');
        setLoading(false);
        return;
      }

      localStorage.setItem('token_lateral', token);
      localStorage.setItem('admin_email', login.toLowerCase());
      localStorage.setItem('admin_session', '1');
      navigate('/administration', { replace: true });
    } catch (e) {
      const msg = e.response?.data?.warningMessage || e.response?.data?.WarningMessage || e.response?.data?.message || 'Connection to administration service failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="glass rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-secondary tracking-tight">Administration</h1>
            <p className="text-gray-500 mt-2">Super Admin Access</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Login"
              className="w-full px-4 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              required
            />

            {error ? <p className="text-red-500 text-sm font-medium text-center">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 gradient-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-4 bg-white/70 border border-gray-200 text-secondary rounded-2xl font-semibold hover:bg-white transition-colors"
            >
              Go to user login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
