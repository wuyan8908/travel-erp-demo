import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render, createMockResponse } from '../utils/testUtils';
import UsersPage from '@/app/users/page';
import { GET_USERS, DELETE_USER } from '@/lib/graphql';
import { mockUsers, mockGraphQLResponses, mockMutationResponses } from '../utils/mockData';

// Mock the MainLayout component
jest.mock('@/components/layout/MainLayout', () => {
  return function MockMainLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="main-layout">{children}</div>;
  };
});

// Mock the form components
jest.mock('@/components/forms/UserForm', () => {
  return function MockUserForm({ onSubmit, onCancel, user }: any) {
    return (
      <div data-testid="user-form">
        <button onClick={onSubmit}>Submit Form</button>
        <button onClick={onCancel}>Cancel Form</button>
        {user && <span data-testid="edit-mode">Edit Mode: {user.name}</span>}
      </div>
    );
  };
});

// Mock the UI components
jest.mock('@/components/ui/Modal', () => {
  return function MockModal({ isOpen, title, children, onClose }: any) {
    return isOpen ? (
      <div data-testid="modal">
        <h2>{title}</h2>
        <button onClick={onClose}>Close Modal</button>
        {children}
      </div>
    ) : null;
  };
});

jest.mock('@/components/ui/ConfirmDialog', () => {
  return function MockConfirmDialog({ isOpen, title, message, onConfirm, onClose }: any) {
    return isOpen ? (
      <div data-testid="confirm-dialog">
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onConfirm}>Confirm</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    ) : null;
  };
});

describe('UsersPage', () => {
  const getUsersMock = createMockResponse(
    { query: GET_USERS },
    mockGraphQLResponses.GET_USERS
  );

  it('renders users page with loading state initially', () => {
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    expect(screen.getByTestId('main-layout')).toBeInTheDocument();
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('Manage system users and their roles')).toBeInTheDocument();
  });

  it('renders users table after loading', async () => {
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
      expect(screen.getByText('Agent User')).toBeInTheDocument();
      expect(screen.getByText('admin@example.com')).toBeInTheDocument();
      expect(screen.getByText('agent@example.com')).toBeInTheDocument();
    });
  });

  it('filters users by search term', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search users/i);
    await user.type(searchInput, 'admin');

    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.queryByText('Agent User')).not.toBeInTheDocument();
  });

  it('filters users by role', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    const roleFilter = screen.getByDisplayValue('All Roles');
    await user.selectOptions(roleFilter, 'ADMIN');

    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.queryByText('Agent User')).not.toBeInTheDocument();
  });

  it('opens create modal when new user button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    const newUserButton = screen.getByRole('button', { name: /new user/i });
    await user.click(newUserButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Create New User')).toBeInTheDocument();
    expect(screen.getByTestId('user-form')).toBeInTheDocument();
  });

  it('opens view modal when view button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByTitle('View user');
    await user.click(viewButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('User Details')).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
  });

  it('opens edit modal when edit button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByTitle('Edit user');
    await user.click(editButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Edit User')).toBeInTheDocument();
    expect(screen.getByTestId('edit-mode')).toBeInTheDocument();
  });

  it('opens delete confirmation when delete button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle('Delete user');
    await user.click(deleteButtons[0]);

    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    expect(screen.getByText('Delete User')).toBeInTheDocument();
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
  });

  it('deletes user when confirmed', async () => {
    const user = userEvent.setup();
    const deleteUserMock = createMockResponse(
      {
        query: DELETE_USER,
        variables: { id: mockUsers[0].id },
      },
      mockMutationResponses.DELETE_USER
    );

    const mocks = [getUsersMock, deleteUserMock, getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByTitle('Delete user');
    await user.click(deleteButtons[0]);

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    });
  });

  it('closes modals when close buttons are clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    // Open create modal
    const newUserButton = screen.getByRole('button', { name: /new user/i });
    await user.click(newUserButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();

    // Close modal
    const closeButton = screen.getByRole('button', { name: /close modal/i });
    await user.click(closeButton);

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('displays user statistics correctly', async () => {
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument(); // Total users
      expect(screen.getByText('1')).toBeInTheDocument(); // Admins
      expect(screen.getByText('1')).toBeInTheDocument(); // Agents
      expect(screen.getByText('0')).toBeInTheDocument(); // Drivers
    });
  });

  it('handles loading state', () => {
    const mocks = [getUsersMock];
    render(<UsersPage />, { mocks });

    // Should show loading spinner initially
    expect(screen.getByTestId('main-layout')).toBeInTheDocument();
  });

  it('handles error state', async () => {
    const errorMock = createMockResponse(
      { query: GET_USERS },
      null,
      new Error('Failed to fetch users')
    );

    render(<UsersPage />, { mocks: [errorMock] });

    await waitFor(() => {
      expect(screen.getByText(/error loading users/i)).toBeInTheDocument();
    });
  });

  it('shows no users found message when list is empty', async () => {
    const emptyMock = createMockResponse(
      { query: GET_USERS },
      { users: [] }
    );

    render(<UsersPage />, { mocks: [emptyMock] });

    await waitFor(() => {
      expect(screen.getByText('No users found')).toBeInTheDocument();
    });
  });
});