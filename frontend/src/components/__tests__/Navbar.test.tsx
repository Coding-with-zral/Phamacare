import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: null, logout: vi.fn() }),
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({ items: [], count: 0, subtotal: 0 }),
}));

import Navbar from '../Navbar';

describe('Navbar', () => {
  it('renders the brand', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
    expect(screen.getByText('Pharma')).toBeInTheDocument();
    expect(screen.getByText('Care')).toBeInTheDocument();
  });

  it('has Shop link', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
    expect(screen.getByRole('link', { name: /synthetic sample only/i })).toHaveAttribute('href', '/shop');
  });

  it('shows disabled accounts when not authenticated', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByRole('link', { name: 'Accounts disabled' })).toHaveAttribute('href', '/login');
  });

  it('has a search input', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
    expect(screen.getByPlaceholderText(/Search medicines/i)).toBeInTheDocument();
  });
});
