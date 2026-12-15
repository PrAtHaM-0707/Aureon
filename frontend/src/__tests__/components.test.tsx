import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import Footer from '@/components/layout/Footer';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    googleLogin: vi.fn(),
    logout: vi.fn(),
  }),
}));

describe('Footer', () => {
  it('renders Aureon brand and navigation links', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByText('Aureon')).toBeInTheDocument();
    expect(screen.getByText('All Sneakers')).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved/i)).toBeInTheDocument();
  });
});

describe('GoogleSignInButton', () => {
  it('renders fallback button when VITE_GOOGLE_CLIENT_ID is unset', () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
    render(
      <MemoryRouter>
        <GoogleSignInButton mode="signin" />
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
    vi.unstubAllEnvs();
  });
});
