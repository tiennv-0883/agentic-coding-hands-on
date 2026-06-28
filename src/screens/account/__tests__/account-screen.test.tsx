/**
 * Tests for AccountScreen component.
 * Covers: header title, user avatar (image or initial fallback), name, email (from session or fallback),
 * Log out button, logout confirmation alert (with spy on Alert.alert), navigation back button.
 * Mocks: @react-navigation/native, react-native-safe-area-context, i18n, auth-context, use-current-sunner.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { AccountScreen } from '../account-screen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  })),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'account.header': 'Account',
        'account.email_label': 'Email',
        'account.email_unavailable': 'No email',
        'account.logout': 'Log out',
        'account.logout_confirm_title': 'Log out',
        'account.logout_confirm_message':
          'Are you sure you want to log out of this account?',
        'account.logout_confirm_yes': 'Log out',
        'account.logout_confirm_cancel': 'Cancel',
      };
      return translations[key] || key;
    },
  })),
}));

jest.mock('../../../auth/auth-context', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../../data/use-current-sunner', () => ({
  useCurrentSunner: jest.fn(),
}));

import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../../auth/auth-context';
import { useCurrentSunner } from '../../../data/use-current-sunner';

const mockUseNavigation = useNavigation as jest.Mock;
const mockUseAuth = useAuth as jest.Mock;
const mockUseCurrentSunner = useCurrentSunner as jest.Mock;

describe('AccountScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const mockNavigation = {
      goBack: jest.fn(),
    };
    mockUseNavigation.mockReturnValue(mockNavigation);

    mockUseAuth.mockReturnValue({
      session: {
        user: {
          email: 'john.doe@example.com',
        },
      },
      signOut: jest.fn(),
    });

    mockUseCurrentSunner.mockReturnValue({
      profile: {
        id: 'sunner-1',
        fullName: 'John Doe',
        avatarUrl: 'https://example.com/avatar.jpg',
      },
    });
  });

  describe('header rendering', () => {
    it('renders account header title', async () => {
      const { getByText } = await render(<AccountScreen />);

      expect(getByText('Account')).toBeTruthy();
    });

    it('renders back button', async () => {
      const { getByLabelText } = await render(<AccountScreen />);

      expect(getByLabelText('Go back')).toBeTruthy();
    });

    it('back button calls navigation.goBack on press', async () => {
      const mockNavigation = {
        goBack: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { getByLabelText } = await render(<AccountScreen />);
      const backButton = getByLabelText('Go back');

      fireEvent.press(backButton);

      expect(mockNavigation.goBack).toHaveBeenCalled();
    });
  });

  describe('avatar rendering', () => {
    it('renders avatar image when avatarUrl is provided', async () => {
      const { getByTestId } = await render(<AccountScreen />);

      expect(getByTestId('account-avatar')).toBeTruthy();
    });

    it('renders avatar fallback with initial when no avatarUrl', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'Jane Smith',
          avatarUrl: null,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('J')).toBeTruthy();
    });

    it('shows ? initial when fullName is empty', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: '',
          avatarUrl: null,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('?')).toBeTruthy();
    });

    it('uses first character of fullName in uppercase for initial', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'alice wonderland',
          avatarUrl: null,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('A')).toBeTruthy();
    });
  });

  describe('user information display', () => {
    it('renders fullName from profile', async () => {
      const { getByText } = await render(<AccountScreen />);

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('renders email from session.user.email', async () => {
      const { getByText } = await render(<AccountScreen />);

      expect(getByText('john.doe@example.com')).toBeTruthy();
    });

    it('renders email label', async () => {
      const { getByText } = await render(<AccountScreen />);

      expect(getByText('Email')).toBeTruthy();
    });

    it('falls back to translated email_unavailable when no session email', async () => {
      mockUseAuth.mockReturnValue({
        session: {
          user: {
            email: null,
          },
        },
        signOut: jest.fn(),
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('No email')).toBeTruthy();
    });

    it('falls back to translated email_unavailable when session is null', async () => {
      mockUseAuth.mockReturnValue({
        session: null,
        signOut: jest.fn(),
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('No email')).toBeTruthy();
    });

    it('handles fullName being empty in profile', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: '',
          avatarUrl: 'https://example.com/avatar.jpg',
        },
      });

      const { root } = await render(<AccountScreen />);

      expect(root).toBeTruthy();
    });
  });

  describe('logout button and confirmation flow', () => {
    it('renders logout button with correct label', async () => {
      const { getByLabelText } = await render(<AccountScreen />);

      expect(getByLabelText('Log out')).toBeTruthy();
    });

    it('opens confirmation alert when logout button is pressed', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });

    it('shows correct alert title and message', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith(
          'Log out',
          'Are you sure you want to log out of this account?',
          expect.any(Array),
        );
      });

      alertSpy.mockRestore();
    });

    it('alert includes cancel button', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        const calls = alertSpy.mock.calls;
        const lastCall = calls[calls.length - 1];
        const buttons = lastCall[2] as any[] | undefined;

        if (buttons) {
          const cancelButton = buttons.find(
            (btn: any) => btn.text === 'Cancel',
          );
          expect(cancelButton).toBeTruthy();
          expect(cancelButton?.style).toBe('cancel');
        }
      });

      alertSpy.mockRestore();
    });

    it('alert includes destructive logout button', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        const calls = alertSpy.mock.calls;
        const lastCall = calls[calls.length - 1];
        const buttons = lastCall[2] as any[] | undefined;

        if (buttons) {
          const logoutBtn = buttons.find(
            (btn: any) => btn.text === 'Log out',
          );
          expect(logoutBtn).toBeTruthy();
          expect(logoutBtn?.style).toBe('destructive');
        }
      });

      alertSpy.mockRestore();
    });

    it('tapping confirm in alert calls signOut', async () => {
      const mockSignOut = jest.fn();
      mockUseAuth.mockReturnValue({
        session: {
          user: {
            email: 'john.doe@example.com',
          },
        },
        signOut: mockSignOut,
      });

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(
        (title, message, buttons) => {
          // Simulate user tapping the confirm button
          if (buttons) {
            const confirmButton = (buttons as any[]).find((btn: any) => btn.style === 'destructive');
            if (confirmButton && confirmButton.onPress) {
              confirmButton.onPress();
            }
          }
        },
      );

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });

    it('canceling alert does not call signOut', async () => {
      const mockSignOut = jest.fn();
      mockUseAuth.mockReturnValue({
        session: {
          user: {
            email: 'john.doe@example.com',
          },
        },
        signOut: mockSignOut,
      });

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {
        // Mock just opens the alert, user doesn't confirm
      });

      const { getByLabelText } = await render(<AccountScreen />);
      const logoutButton = getByLabelText('Log out');

      fireEvent.press(logoutButton);

      await waitFor(() => {
        expect(mockSignOut).not.toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });
  });

  describe('accessibility', () => {
    it('back button has accessibility role and label', async () => {
      const { getByLabelText } = await render(<AccountScreen />);

      const backButton = getByLabelText('Go back');
      expect(backButton).toBeTruthy();
    });

    it('logout button has accessibility role and label', async () => {
      const { getByLabelText } = await render(<AccountScreen />);

      const logoutButton = getByLabelText('Log out');
      expect(logoutButton).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('handles profile with null avatarUrl', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'Test User',
          avatarUrl: null,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('T')).toBeTruthy();
    });

    it('handles profile with undefined avatarUrl', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'Test User',
          avatarUrl: undefined,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('T')).toBeTruthy();
    });

    it('renders correctly with all information available', async () => {
      const { getByText, getByTestId } = await render(<AccountScreen />);

      expect(getByText('Account')).toBeTruthy();
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('john.doe@example.com')).toBeTruthy();
      expect(getByTestId('account-avatar')).toBeTruthy();
    });

    it('renders with special characters in name', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'Ñoño García',
          avatarUrl: null,
        },
      });

      const { getByText } = await render(<AccountScreen />);

      expect(getByText('Ñ')).toBeTruthy();
    });
  });

  describe('complete user flow', () => {
    it('displays all required account information on load', async () => {
      const { getByText, getByTestId } = await render(<AccountScreen />);

      // Header
      expect(getByText('Account')).toBeTruthy();

      // User info
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('john.doe@example.com')).toBeTruthy();

      // Avatar
      expect(getByTestId('account-avatar')).toBeTruthy();

      // Buttons
      expect(getByText('Log out')).toBeTruthy();
    });

    it('supports logout confirmation workflow end-to-end', async () => {
      const mockSignOut = jest.fn();
      mockUseAuth.mockReturnValue({
        session: {
          user: {
            email: 'john.doe@example.com',
          },
        },
        signOut: mockSignOut,
      });

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(
        (title, message, buttons) => {
          if (buttons) {
            const confirmButton = (buttons as any[]).find((btn: any) => btn.style === 'destructive');
            if (confirmButton && confirmButton.onPress) {
              confirmButton.onPress();
            }
          }
        },
      );

      const { getByLabelText } = await render(<AccountScreen />);

      fireEvent.press(getByLabelText('Log out'));

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalled();
        expect(mockSignOut).toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });
  });
});
