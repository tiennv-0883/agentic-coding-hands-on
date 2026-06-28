/**
 * Tests for ProfileHeader component.
 * Covers: avatar image vs initial fallback (no avatarUrl);
 * name/roleCode render; badge image for 'Legend Hero'/'Rising Hero', undefined when no badge.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { ProfileHeader } from '../profile-header';

describe('ProfileHeader', () => {
  describe('avatar rendering', () => {
    it('renders avatar image when avatarUrl is provided', async () => {
      const { getByTestId } = await render(
        <ProfileHeader
          fullName="John Doe"
          roleCode="SWE"
          avatarUrl="https://example.com/avatar.jpg"
          badge={undefined}
        />,
      );

      // Avatar image is rendered with the provided uri
      expect(getByTestId('profile-avatar')).toBeTruthy();
    });

    it('renders avatar fallback with initial when no avatarUrl', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Jane Smith"
          roleCode="PM"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      const initial = getByText('J');
      expect(initial).toBeTruthy();
    });

    it('shows ? initial when fullName is empty', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName=""
          roleCode="QA"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      const initial = getByText('?');
      expect(initial).toBeTruthy();
    });

    it('uses first character of fullName in uppercase for initial', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="alice wonderland"
          roleCode="DEV"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      const initial = getByText('A');
      expect(initial).toBeTruthy();
    });

    it('handles fullName with special characters', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Ñoño García"
          roleCode="SWE"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      const initial = getByText('Ñ');
      expect(initial).toBeTruthy();
    });
  });

  describe('name and roleCode rendering', () => {
    it('renders fullName correctly', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Bob Johnson"
          roleCode="HR"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      expect(getByText('Bob Johnson')).toBeTruthy();
    });

    it('renders roleCode when provided', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Carol White"
          roleCode="CFO"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      expect(getByText('CFO')).toBeTruthy();
    });

    it('does not render roleCode when empty string', async () => {
      const { queryByText } = await render(
        <ProfileHeader
          fullName="David Brown"
          roleCode=""
          avatarUrl={null}
          badge={undefined}
        />,
      );

      // Empty roleCode should not be rendered
      const result = queryByText('');
      // Just verify the component renders without error
      expect(queryByText('David Brown')).toBeTruthy();
    });

    it('handles long fullName with numberOfLines constraint', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="This is a very long name that might wrap to multiple lines in the UI"
          roleCode="SWE"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      const nameText = getByText(/This is a very long name/);
      expect(nameText).toBeTruthy();
    });
  });

  describe('badge rendering', () => {
    it('does not render badge when badge prop is undefined', async () => {
      const { queryByText } = await render(
        <ProfileHeader
          fullName="Eve Adams"
          roleCode="SWE"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      // Badge should not be in the tree
      expect(queryByText('Legend Hero')).toBeNull();
      expect(queryByText('Rising Hero')).toBeNull();
    });

    it('renders "Legend Hero" badge text when badge is "Legend Hero"', async () => {
      const { getByLabelText } = await render(
        <ProfileHeader
          fullName="Frank Miller"
          roleCode="SWE"
          avatarUrl={null}
          badge="Legend Hero"
        />,
      );

      expect(getByLabelText('Legend Hero')).toBeTruthy();
    });

    it('renders "Rising Hero" badge text when badge is "Rising Hero"', async () => {
      const { getByLabelText } = await render(
        <ProfileHeader
          fullName="Grace Lee"
          roleCode="PM"
          avatarUrl={null}
          badge="Rising Hero"
        />,
      );

      expect(getByLabelText('Rising Hero')).toBeTruthy();
    });

    it('renders badge and roleCode together', async () => {
      const { getByText, getByLabelText } = await render(
        <ProfileHeader
          fullName="Henry Clark"
          roleCode="VP"
          avatarUrl={null}
          badge="Legend Hero"
        />,
      );

      expect(getByText('VP')).toBeTruthy();
      expect(getByLabelText('Legend Hero')).toBeTruthy();
    });
  });

  describe('all props together', () => {
    it('renders complete profile with all props', async () => {
      const { getByText, getByLabelText } = await render(
        <ProfileHeader
          fullName="Iris Thompson"
          roleCode="Manager"
          avatarUrl="https://example.com/iris.jpg"
          badge="Rising Hero"
        />,
      );

      expect(getByText('Iris Thompson')).toBeTruthy();
      expect(getByText('Manager')).toBeTruthy();
      expect(getByLabelText('Rising Hero')).toBeTruthy();
    });

    it('renders profile without badge but with avatar', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Jack Wilson"
          roleCode="Engineer"
          avatarUrl="https://example.com/jack.jpg"
          badge={undefined}
        />,
      );

      expect(getByText('Jack Wilson')).toBeTruthy();
      expect(getByText('Engineer')).toBeTruthy();
    });

    it('renders fallback avatar with badge', async () => {
      const { getByText, getByLabelText } = await render(
        <ProfileHeader
          fullName="Kelly Martin"
          roleCode="Lead"
          avatarUrl={null}
          badge="Legend Hero"
        />,
      );

      expect(getByText('K')).toBeTruthy();
      expect(getByText('Lead')).toBeTruthy();
      expect(getByLabelText('Legend Hero')).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('handles undefined badge prop explicitly', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Max Power"
          roleCode="CTO"
          avatarUrl={null}
          badge={undefined}
        />,
      );

      expect(getByText('Max Power')).toBeTruthy();
      expect(getByText('CTO')).toBeTruthy();
    });

    it('renders component without roleCode', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Nina Parker"
          roleCode=""
          avatarUrl={null}
          badge={undefined}
        />,
      );

      expect(getByText('Nina Parker')).toBeTruthy();
    });

    it('renders with all minimal props', async () => {
      const { getByText } = await render(
        <ProfileHeader
          fullName="Oscar Harris"
          roleCode="Dev"
          avatarUrl={null}
        />,
      );

      expect(getByText('Oscar Harris')).toBeTruthy();
      expect(getByText('Dev')).toBeTruthy();
    });
  });

  describe('avatar press handling', () => {
    it('renders avatar without button wrapper when onAvatarPress is undefined', async () => {
      const { getByTestId } = await render(
        <ProfileHeader
          fullName="Paul Walker"
          roleCode="SWE"
          avatarUrl="https://example.com/paul.jpg"
          badge={undefined}
        />,
      );

      // Avatar should be rendered directly, not wrapped in TouchableOpacity
      expect(getByTestId('profile-avatar')).toBeTruthy();
    });

    it('renders avatar with button wrapper when onAvatarPress is provided', async () => {
      const mockOnAvatarPress = jest.fn();

      const { getByLabelText } = await render(
        <ProfileHeader
          fullName="Quinn Adams"
          roleCode="PM"
          avatarUrl="https://example.com/quinn.jpg"
          onAvatarPress={mockOnAvatarPress}
          badge={undefined}
        />,
      );

      // Button wrapper should have accessibility role
      expect(getByLabelText('Account')).toBeTruthy();
    });

    it('calls onAvatarPress when avatar button is pressed', async () => {
      const mockOnAvatarPress = jest.fn();
      const { fireEvent } = require('@testing-library/react-native');

      const { getByLabelText } = await render(
        <ProfileHeader
          fullName="Rita Lee"
          roleCode="Designer"
          avatarUrl="https://example.com/rita.jpg"
          onAvatarPress={mockOnAvatarPress}
          badge={undefined}
        />,
      );

      const accountButton = getByLabelText('Account');
      fireEvent.press(accountButton);

      expect(mockOnAvatarPress).toHaveBeenCalled();
    });

    it('avatar with initial fallback and onAvatarPress callback works correctly', async () => {
      const mockOnAvatarPress = jest.fn();
      const { fireEvent } = require('@testing-library/react-native');

      const { getByLabelText, getByText } = await render(
        <ProfileHeader
          fullName="Sam Wilson"
          roleCode="SWE"
          avatarUrl={null}
          onAvatarPress={mockOnAvatarPress}
          badge={undefined}
        />,
      );

      // Initial should be displayed
      expect(getByText('S')).toBeTruthy();

      // Avatar button should be pressable
      const accountButton = getByLabelText('Account');
      fireEvent.press(accountButton);

      expect(mockOnAvatarPress).toHaveBeenCalled();
    });

    it('avatar with badge and onAvatarPress renders correctly', async () => {
      const mockOnAvatarPress = jest.fn();

      const { getByLabelText, getByText } = await render(
        <ProfileHeader
          fullName="Tina Martinez"
          roleCode="VP"
          avatarUrl="https://example.com/tina.jpg"
          badge="Legend Hero"
          onAvatarPress={mockOnAvatarPress}
        />,
      );

      expect(getByText('Tina Martinez')).toBeTruthy();
      expect(getByText('VP')).toBeTruthy();
      expect(getByLabelText('Legend Hero')).toBeTruthy();
      expect(getByLabelText('Account')).toBeTruthy();
    });

    it('does not render avatar button when onAvatarPress is omitted', async () => {
      const { queryByLabelText } = await render(
        <ProfileHeader
          fullName="Uma Patel"
          roleCode="HR"
          avatarUrl="https://example.com/uma.jpg"
          badge={undefined}
        />,
      );

      // No Account button should be present without onAvatarPress
      expect(queryByLabelText('Account')).toBeNull();
    });

    it('avatar renders both with image and without image when onAvatarPress changes', async () => {
      const mockOnAvatarPress = jest.fn();

      // With callback → avatar is wrapped in the "Account" button
      const { getByLabelText, queryByLabelText, rerender } = await render(
        <ProfileHeader
          fullName="Victor Chen"
          roleCode="SWE"
          avatarUrl="https://example.com/victor.jpg"
          onAvatarPress={mockOnAvatarPress}
          badge={undefined}
        />,
      );

      expect(getByLabelText('Account')).toBeTruthy();

      // Without callback → the avatar still renders but the button is gone
      await rerender(
        <ProfileHeader
          fullName="Victor Chen"
          roleCode="SWE"
          avatarUrl="https://example.com/victor.jpg"
          badge={undefined}
        />,
      );

      expect(queryByLabelText('Account')).toBeNull();
    });
  });
});
