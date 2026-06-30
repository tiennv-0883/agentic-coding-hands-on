/**
 * Tests for AwardBadge component.
 * Covers: name-plate image rendering, text fallback when imageKey missing (TC_FUN_004),
 * size prop, no crash on null imageKey.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { AwardBadge } from '../award-badge';

describe('AwardBadge', () => {
  describe('with image key', () => {
    it('renders name plate image for top_talent', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      const image = getByTestId('award-badge-image');
      expect(image).toBeTruthy();
      // Image source should reference top_talent plate
      expect(image.props.source).toBeDefined();
    });

    it('renders name plate image for top_project', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_project" name="Top Project" size={240} />,
      );

      const image = getByTestId('award-badge-image');
      expect(image).toBeTruthy();
    });

    it('applies correct size to badge container', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={200} />,
      );

      const badge = getByTestId('award-badge-container');
      const styles = badge.props.style;
      expect(styles).toContainEqual(expect.objectContaining({
        width: 200,
        height: 200,
      }));
    });

    it('applies custom size to badge', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={300} />,
      );

      const badge = getByTestId('award-badge-container');
      const styles = badge.props.style;
      expect(styles).toContainEqual(expect.objectContaining({
        width: 300,
        height: 300,
      }));
    });
  });

  describe('with null image key (TC_FUN_004 fallback)', () => {
    it('renders text fallback when imageKey is null', async () => {
      const { getByText } = await render(
        <AwardBadge imageKey={null} name="Future Award" size={240} />,
      );

      expect(getByText('FUTURE AWARD')).toBeTruthy();
    });

    it('uppercases award name in fallback text', async () => {
      const { getByText } = await render(
        <AwardBadge imageKey={null} name="Team Player" size={240} />,
      );

      expect(getByText('TEAM PLAYER')).toBeTruthy();
    });

    it('does not crash with null imageKey', async () => {
      expect(() => {
        render(<AwardBadge imageKey={null} name="Award" size={240} />);
      }).not.toThrow();
    });

    it('renders accessibility label even with null imageKey', async () => {
      const { getByLabelText } = await render(
        <AwardBadge imageKey={null} name="Award" size={240} />,
      );

      expect(getByLabelText('Award')).toBeTruthy();
    });
  });

  describe('with unknown image key', () => {
    it('falls back to text when imageKey not in AWARD_NAME_PLATES', async () => {
      const { getByText } = await render(
        <AwardBadge imageKey="unknown_award" name="Unknown Award" size={240} />,
      );

      expect(getByText('UNKNOWN AWARD')).toBeTruthy();
    });
  });

  describe('text fallback rendering', () => {
    it('handles multi-word award names', async () => {
      const { getByText } = await render(
        <AwardBadge imageKey={null} name="Most Valuable Player" size={240} />,
      );

      expect(getByText('MOST VALUABLE PLAYER')).toBeTruthy();
    });

    it('handles very long award names', async () => {
      const longName = 'Outstanding Contribution to Excellence';
      const { getByText } = await render(
        <AwardBadge imageKey={null} name={longName} size={240} />,
      );

      expect(getByText(longName.toUpperCase())).toBeTruthy();
    });

    it('applies numberOfLines prop to fallback text', async () => {
      const { getByText } = await render(
        <AwardBadge imageKey={null} name="Long Name Award" size={240} />,
      );

      const text = getByText('LONG NAME AWARD');
      expect(text.props.numberOfLines).toBe(2);
    });
  });

  describe('badge styling', () => {
    it('applies border radius proportional to size (design ~7.14%)', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      const badge = getByTestId('award-badge-container');
      const styles = badge.props.style;
      expect(styles).toContainEqual(expect.objectContaining({
        borderRadius: 240 * 0.0714,
      }));
    });

    it('applies the gold glow shadow on the container', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      const badge = getByTestId('award-badge-container');
      const styles = badge.props.style;
      expect(styles).toContainEqual(expect.objectContaining({
        shadowColor: '#FAE287',
      }));
    });

    it('centers content with flexbox', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey={null} name="Award" size={240} />,
      );

      const badge = getByTestId('award-badge-container');
      const styles = badge.props.style;
      expect(styles).toContainEqual(expect.objectContaining({
        alignItems: 'center',
        justifyContent: 'center',
      }));
    });
  });

  describe('accessibility', () => {
    it('provides accessibility label with award name', async () => {
      const { getByLabelText } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      expect(getByLabelText('Top Talent')).toBeTruthy();
    });

    it('provides accessibility label even with fallback', async () => {
      const { getByLabelText } = await render(
        <AwardBadge imageKey={null} name="Custom Award" size={240} />,
      );

      expect(getByLabelText('Custom Award')).toBeTruthy();
    });
  });

  describe('image dimensions', () => {
    it('calculates correct plate width and height', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      // Name plate ≈ 65.6% wide; generous height (0.30) + contain preserves aspect.
      const image = getByTestId('award-badge-image');
      expect(image.props.style.width).toBe(240 * 0.656);
      expect(image.props.style.height).toBe(240 * 0.3);
    });

    it('applies contain resize mode to image', async () => {
      const { getByTestId } = await render(
        <AwardBadge imageKey="top_talent" name="Top Talent" size={240} />,
      );

      const image = getByTestId('award-badge-image');
      expect(image.props.resizeMode).toBe('contain');
    });
  });
});
