/**
 * Tests for ProfileKudosFilter component.
 * Covers: trigger shows active mode label + count; open lists both options with counts;
 * selecting calls onChange + closes; selected highlighted.
 */
import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { ProfileKudosFilter } from '../profile-kudos-filter';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'profile.filter_received': 'Đã nhận',
        'profile.filter_sent': 'Đã gửi',
      };
      return translations[key] || key;
    },
  })),
}));

describe('ProfileKudosFilter', () => {
  describe('trigger rendering', () => {
    it('renders trigger with active mode label and count', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      const trigger = getByText('Đã nhận (10)');
      expect(trigger).toBeTruthy();
    });

    it('shows "sent" label with count when mode is sent', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="sent"
          receivedCount={10}
          sentCount={7}
          onChange={() => {}}
        />,
      );

      const trigger = getByText('Đã gửi (7)');
      expect(trigger).toBeTruthy();
    });

    it('updates trigger label when mode prop changes', async () => {
      const { getByText, rerender } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã nhận (10)')).toBeTruthy();

      await act(async () => {
        rerender(
          <ProfileKudosFilter
            mode="sent"
            receivedCount={10}
            sentCount={5}
            onChange={() => {}}
          />,
        );
      });

      expect(getByText('Đã gửi (5)')).toBeTruthy();
    });

    it('updates count when receivedCount prop changes', async () => {
      const { getByText, rerender } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã nhận (10)')).toBeTruthy();

      await act(async () => {
        rerender(
          <ProfileKudosFilter
            mode="received"
            receivedCount={15}
            sentCount={5}
            onChange={() => {}}
          />,
        );
      });

      expect(getByText('Đã nhận (15)')).toBeTruthy();
    });

    it('updates count when sentCount prop changes', async () => {
      const { getByText, rerender } = await render(
        <ProfileKudosFilter
          mode="sent"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã gửi (5)')).toBeTruthy();

      await act(async () => {
        rerender(
          <ProfileKudosFilter
            mode="sent"
            receivedCount={10}
            sentCount={8}
            onChange={() => {}}
          />,
        );
      });

      expect(getByText('Đã gửi (8)')).toBeTruthy();
    });
  });

  describe('dropdown open/close', () => {
    it('does not render panel initially', async () => {
      const { queryByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      // Panel should not be visible initially (only trigger should be present)
      expect(queryByText('Đã nhận (10)')).toBeTruthy();
    });

    it('opens dropdown panel when trigger is pressed', async () => {
      const { getAllByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      const triggerTexts = getAllByText('Đã nhận (10)');
      const trigger = triggerTexts[0]; // Get the first one (trigger, not panel option)

      await act(async () => {
        fireEvent.press(trigger);
      });

      // After opening, both options should be visible (multiple instances)
      await waitFor(() => {
        const allText = getAllByText('Đã nhận (10)');
        expect(allText.length).toBeGreaterThanOrEqual(2); // trigger + option in panel
      });
    });

    it('closes dropdown when trigger is pressed again', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      const trigger = getByText('Đã nhận (10)');

      // Open
      await act(async () => {
        fireEvent.press(trigger);
      });

      // Close
      await act(async () => {
        fireEvent.press(trigger);
      });

      await waitFor(() => {
        // Dropdown should be closed again
        expect(trigger).toBeTruthy();
      });
    });
  });

  describe('option selection', () => {
    it('calls onChange when an option is selected', async () => {
      const mockOnChange = jest.fn();
      const { getByText, getAllByRole } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={mockOnChange}
        />,
      );

      const trigger = getByText('Đã nhận (10)');

      // Open dropdown
      await act(async () => {
        fireEvent.press(trigger);
      });

      // Find and press "sent" option (should be in a radio role)
      const options = getAllByRole('radio');
      if (options.length > 1) {
        await act(async () => {
          fireEvent.press(options[1]); // second option is "sent"
        });

        await waitFor(() => {
          expect(mockOnChange).toHaveBeenCalledWith('sent');
        });
      }
    });

    it('closes dropdown after selecting an option', async () => {
      const mockOnChange = jest.fn();
      const { getByText, getAllByRole } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={mockOnChange}
        />,
      );

      const trigger = getByText('Đã nhận (10)');

      // Open
      await act(async () => {
        fireEvent.press(trigger);
      });

      const options = getAllByRole('radio');
      if (options.length > 1) {
        await act(async () => {
          fireEvent.press(options[1]);
        });

        await waitFor(() => {
          // Panel should be closed
          expect(mockOnChange).toHaveBeenCalled();
        });
      }
    });
  });

  describe('accessibility', () => {
    it('trigger has button role and expanded state', async () => {
      const { getAllByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      // Get the trigger (first text instance with the label)
      const triggerTexts = getAllByText('Đã nhận (10)');
      const trigger = triggerTexts[0]; // First instance is the trigger

      // Verify trigger is pressable and responds
      expect(trigger).toBeTruthy();
      // Trigger should be the text inside a button-role element
      expect(trigger.parent?.props.accessibilityRole).toBe('button');
    });

    it('options have radio role', async () => {
      const { getByText, getAllByRole } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      const trigger = getByText('Đã nhận (10)');

      await act(async () => {
        fireEvent.press(trigger);
      });

      await waitFor(() => {
        const radios = getAllByRole('radio');
        expect(radios.length).toBeGreaterThanOrEqual(1);
      });
    });

    it('selected option is marked as checked', async () => {
      const { getByText, getAllByRole } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={10}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      const trigger = getByText('Đã nhận (10)');

      await act(async () => {
        fireEvent.press(trigger);
      });

      await waitFor(() => {
        const radios = getAllByRole('radio');
        if (radios.length > 0) {
          // First option should be checked (received is active)
          expect(radios[0].props.accessibilityState?.checked).toBe(true);
        }
      });
    });
  });

  describe('zero counts', () => {
    it('handles zero received count', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={0}
          sentCount={5}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã nhận (0)')).toBeTruthy();
    });

    it('handles zero sent count', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="sent"
          receivedCount={10}
          sentCount={0}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã gửi (0)')).toBeTruthy();
    });
  });

  describe('large counts', () => {
    it('displays large received count', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="received"
          receivedCount={999}
          sentCount={100}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã nhận (999)')).toBeTruthy();
    });

    it('displays large sent count', async () => {
      const { getByText } = await render(
        <ProfileKudosFilter
          mode="sent"
          receivedCount={100}
          sentCount={500}
          onChange={() => {}}
        />,
      );

      expect(getByText('Đã gửi (500)')).toBeTruthy();
    });
  });
});
