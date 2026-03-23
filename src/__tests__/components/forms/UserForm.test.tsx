import { screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render, createMockResponse } from '../../utils/testUtils';
import UserForm from '@/components/forms/UserForm';
import { CREATE_USER, UPDATE_USER, GET_USERS } from '@/lib/graphql';
import { mockUsers, mockMutationResponses } from '../../utils/mockData';

const mockOnSubmit = jest.fn();
const mockOnCancel = jest.fn();

const defaultProps = {
  onSubmit: mockOnSubmit,
  onCancel: mockOnCancel,
};

describe('UserForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Create Mode', () => {
    it('renders create form correctly', () => {
      const mocks = [
        createMockResponse(
          { query: CREATE_USER },
          mockMutationResponses.CREATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} />, { mocks });

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create user/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('validates required fields', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          { query: CREATE_USER },
          mockMutationResponses.CREATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} />, { mocks });

      const submitButton = screen.getByRole('button', { name: /create user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument();
        expect(screen.getByText(/name is required/i)).toBeInTheDocument();
        expect(screen.getByText(/password is required/i)).toBeInTheDocument();
      });
    });

    it('validates email format', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          { query: CREATE_USER },
          mockMutationResponses.CREATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} />, { mocks });

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid-email');

      const submitButton = screen.getByRole('button', { name: /create user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email is invalid/i)).toBeInTheDocument();
      });
    });

    it('validates password length', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          { query: CREATE_USER },
          mockMutationResponses.CREATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} />, { mocks });

      const passwordInput = screen.getByLabelText(/password/i);
      await user.type(passwordInput, '123');

      const submitButton = screen.getByRole('button', { name: /create user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument();
      });
    });

    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          {
            query: CREATE_USER,
            variables: {
              email: 'test@example.com',
              name: 'Test User',
              role: 'AGENT',
              password: 'password123',
            },
          },
          mockMutationResponses.CREATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} />, { mocks });

      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/name/i), 'Test User');
      await user.selectOptions(screen.getByLabelText(/role/i), 'AGENT');
      await user.type(screen.getByLabelText(/password/i), 'password123');

      const submitButton = screen.getByRole('button', { name: /create user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });
  });

  describe('Edit Mode', () => {
    const userToEdit = mockUsers[0];

    it('renders edit form with pre-filled data', () => {
      const mocks = [
        createMockResponse(
          { query: UPDATE_USER },
          mockMutationResponses.UPDATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} user={userToEdit} />, { mocks });

      expect(screen.getByDisplayValue(userToEdit.email)).toBeInTheDocument();
      expect(screen.getByDisplayValue(userToEdit.name)).toBeInTheDocument();
      expect(screen.getByDisplayValue(userToEdit.role)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /update user/i })).toBeInTheDocument();
    });

    it('does not require password for updates', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          {
            query: UPDATE_USER,
            variables: {
              id: userToEdit.id,
              email: userToEdit.email,
              name: userToEdit.name,
              role: userToEdit.role,
            },
          },
          mockMutationResponses.UPDATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} user={userToEdit} />, { mocks });

      const submitButton = screen.getByRole('button', { name: /update user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });

    it('updates user with new password if provided', async () => {
      const user = userEvent.setup();
      const mocks = [
        createMockResponse(
          {
            query: UPDATE_USER,
            variables: {
              id: userToEdit.id,
              email: userToEdit.email,
              name: userToEdit.name,
              role: userToEdit.role,
              password: 'newpassword123',
            },
          },
          mockMutationResponses.UPDATE_USER
        ),
      ];

      render(<UserForm {...defaultProps} user={userToEdit} />, { mocks });

      await user.type(screen.getByLabelText(/password/i), 'newpassword123');

      const submitButton = screen.getByRole('button', { name: /update user/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<UserForm {...defaultProps} />);

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('clears field errors when user starts typing', async () => {
    const user = userEvent.setup();
    const mocks = [
      createMockResponse(
        { query: CREATE_USER },
        mockMutationResponses.CREATE_USER
      ),
    ];

    render(<UserForm {...defaultProps} />, { mocks });

    // Trigger validation by submitting empty form
    const submitButton = screen.getByRole('button', { name: /create user/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });

    // Start typing in email field
    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'test@example.com');

    // Error should be cleared
    await waitFor(() => {
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument();
    });
  });
});