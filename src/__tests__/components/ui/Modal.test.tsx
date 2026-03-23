import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../utils/testUtils';
import Modal from '@/components/ui/Modal';

const mockOnClose = jest.fn();

const defaultProps = {
  isOpen: true,
  onClose: mockOnClose,
  title: 'Test Modal',
  children: <div>Modal Content</div>,
};

describe('Modal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders modal when isOpen is true', () => {
    render(<Modal {...defaultProps} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal Content')).toBeInTheDocument();
  });

  it('does not render modal when isOpen is false', () => {
    render(<Modal {...defaultProps} isOpen={false} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);

    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when escape key is pressed', () => {
    render(<Modal {...defaultProps} />);

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when backdrop is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);

    const backdrop = screen.getByTestId('modal-backdrop');
    await user.click(backdrop);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when modal content is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);

    const modalContent = screen.getByText('Modal Content');
    await user.click(modalContent);

    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('applies different max widths correctly', () => {
    const { rerender } = render(<Modal {...defaultProps} maxWidth="sm" />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-sm');

    rerender(<Modal {...defaultProps} maxWidth="md" />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-md');

    rerender(<Modal {...defaultProps} maxWidth="lg" />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-lg');

    rerender(<Modal {...defaultProps} maxWidth="xl" />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-xl');

    rerender(<Modal {...defaultProps} maxWidth="2xl" />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-2xl');
  });

  it('defaults to md max width when not specified', () => {
    render(<Modal {...defaultProps} />);
    expect(screen.getByRole('dialog')).toHaveClass('max-w-md');
  });

  it('prevents body scroll when modal is open', () => {
    render(<Modal {...defaultProps} />);
    expect(document.body).toHaveClass('overflow-hidden');
  });

  it('restores body scroll when modal is closed', () => {
    const { rerender } = render(<Modal {...defaultProps} />);
    expect(document.body).toHaveClass('overflow-hidden');

    rerender(<Modal {...defaultProps} isOpen={false} />);
    expect(document.body).not.toHaveClass('overflow-hidden');
  });

  it('has proper ARIA attributes', () => {
    render(<Modal {...defaultProps} />);

    const modal = screen.getByRole('dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toHaveAttribute('aria-labelledby');

    const title = screen.getByText('Test Modal');
    expect(title).toHaveAttribute('id');
    expect(modal.getAttribute('aria-labelledby')).toBe(title.getAttribute('id'));
  });

  it('focuses the modal when opened', () => {
    render(<Modal {...defaultProps} />);

    const modal = screen.getByRole('dialog');
    expect(modal).toHaveFocus();
  });

  it('traps focus within the modal', async () => {
    const user = userEvent.setup();
    render(
      <Modal {...defaultProps}>
        <button>First Button</button>
        <button>Second Button</button>
      </Modal>
    );

    const firstButton = screen.getByRole('button', { name: 'First Button' });
    const secondButton = screen.getByRole('button', { name: 'Second Button' });
    const closeButton = screen.getByRole('button', { name: /close/i });

    // Tab should cycle through focusable elements
    await user.tab();
    expect(closeButton).toHaveFocus();

    await user.tab();
    expect(firstButton).toHaveFocus();

    await user.tab();
    expect(secondButton).toHaveFocus();

    // Tab should wrap back to close button
    await user.tab();
    expect(closeButton).toHaveFocus();

    // Shift+Tab should go backwards
    await user.tab({ shift: true });
    expect(secondButton).toHaveFocus();
  });

  it('renders with animation classes', () => {
    render(<Modal {...defaultProps} />);

    const backdrop = screen.getByTestId('modal-backdrop');
    const modal = screen.getByRole('dialog');

    expect(backdrop).toHaveClass('animate-in', 'fade-in-0');
    expect(modal).toHaveClass('animate-in', 'fade-in-0', 'zoom-in-95');
  });
});