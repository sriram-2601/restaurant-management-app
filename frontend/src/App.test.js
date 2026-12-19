import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from './App';
import { apiClient } from './api';

jest.mock('axios', () => {
  const mockInstance = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      create: () => mockInstance,
      ...mockInstance,
    },
  };
});

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  apiClient.get.mockImplementation((url) => {
    if (url === '/api/menu') {
      return Promise.resolve({
        data: [
          {
            _id: 'm1',
            name: 'Butter Chicken',
            description: 'Creamy spiced tomato curry',
            price: 14.99,
            category: 'Indian',
          },
          {
            _id: 'm2',
            name: 'Hakka Noodles',
            description: 'Wok-tossed noodles',
            price: 10.99,
            category: 'Chinese',
          },
        ],
      });
    }
    if (url === '/api/auth/google/status') {
      return Promise.resolve({ data: { configured: false } });
    }
    return Promise.resolve({ data: [] });
  });
});

test('renders restaurant navbar and menu items with category filter', async () => {
  render(<App />);
  expect(screen.getByText(/Restaurant App/i)).toBeInTheDocument();
  expect(screen.getByText(/Our Menu/i)).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText(/Butter Chicken/i)).toBeInTheDocument();
    expect(screen.getByText(/Hakka Noodles/i)).toBeInTheDocument();
  });

  fireEvent.click(screen.getByText('Chinese'));
  expect(screen.queryByText(/Butter Chicken/i)).not.toBeInTheDocument();
  expect(screen.getByText(/Hakka Noodles/i)).toBeInTheDocument();
});

test('navigates to login page and shows Google OAuth notice when unconfigured', async () => {
  window.history.pushState({}, '', '/login');
  render(<App />);

  expect(screen.getByRole('heading', { name: /Login/i })).toBeInTheDocument();
  const googleBtn = screen.getByRole('button', { name: /Login with Google/i });
  fireEvent.click(googleBtn);

  await waitFor(() => {
    expect(screen.getByText(/Google OAuth is not configured/i)).toBeInTheDocument();
  });
});
