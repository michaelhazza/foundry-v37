import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useLocation } from 'wouter';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['auth', 'me'],
    queryFn: () => api.get<User>('/auth/me'),
    retry: false,
    staleTime: 10 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/login', data),
    onSuccess: (data) => {
      api.setToken(data.tokens.accessToken);
      api.setRefreshToken(data.tokens.refreshToken);
      queryClient.setQueryData(['auth', 'me'], data.user);
      setLocation('/');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: { email: string; password: string; name: string; organizationName: string }) =>
      api.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/register', data),
    onSuccess: (data) => {
      api.setToken(data.tokens.accessToken);
      api.setRefreshToken(data.tokens.refreshToken);
      queryClient.setQueryData(['auth', 'me'], data.user);
      setLocation('/');
    },
  });

  const logout = () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    api.clearTokens();
    queryClient.clear();
    setLocation('/login');
  };

  return {
    user: user ?? null,
    isLoading,
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    registerError: registerMutation.error,
    isRegistering: registerMutation.isPending,
    logout,
  };
}
