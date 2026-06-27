import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { I18nProvider } from '../../../../../i18n/i18n-context';
import { SpotlightBoard, SPOTLIGHT_MOCK_NAMES } from '../spotlight-board';
import {
  weightToFontSize,
  weightToColorIndex,
  computePosition,
} from '../spotlight-word-cloud';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  FONT_MIN,
  FONT_MAX,
} from '../spotlight-layout-utils';

// ─── Pure function unit tests ─────────────────────────────────────────────────

describe('weightToFontSize', () => {
  it('returns FONT_MIN when weight is 0', () => {
    expect(weightToFontSize(0, 100)).toBe(FONT_MIN);
  });

  it('returns FONT_MAX when weight equals maxWeight', () => {
    expect(weightToFontSize(100, 100)).toBe(FONT_MAX);
  });

  it('returns FONT_MIN when maxWeight is 0 (guard against divide-by-zero)', () => {
    expect(weightToFontSize(0, 0)).toBe(FONT_MIN);
  });

  it('scales linearly between min and max', () => {
    const result = weightToFontSize(50, 100);
    expect(result).toBeGreaterThanOrEqual(FONT_MIN);
    expect(result).toBeLessThanOrEqual(FONT_MAX);
    expect(result).toBe(FONT_MIN + Math.round(0.5 * (FONT_MAX - FONT_MIN)));
  });

  it('clamps weight above maxWeight to FONT_MAX', () => {
    expect(weightToFontSize(200, 100)).toBe(FONT_MAX);
  });
});

describe('weightToColorIndex', () => {
  it('returns 0 when weight is 0', () => {
    expect(weightToColorIndex(0, 100)).toBe(0);
  });

  it('returns last index (4) when weight equals maxWeight', () => {
    expect(weightToColorIndex(100, 100)).toBe(4);
  });

  it('returns 0 when maxWeight is 0 (guard)', () => {
    expect(weightToColorIndex(0, 0)).toBe(0);
  });

  it('returns a value in [0, 4]', () => {
    for (const w of [10, 25, 50, 75, 90]) {
      const idx = weightToColorIndex(w, 100);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThanOrEqual(4);
    }
  });
});

describe('computePosition', () => {
  it('returns numbers for x and y', () => {
    const pos = computePosition(0, 10, 14);
    expect(typeof pos.x).toBe('number');
    expect(typeof pos.y).toBe('number');
  });

  it('is deterministic — same index yields same result', () => {
    const a = computePosition(3, 20, 14);
    const b = computePosition(3, 20, 14);
    expect(a).toEqual(b);
  });

  it('keeps x within canvas width', () => {
    for (let i = 0; i < 44; i++) {
      const { x } = computePosition(i, 44, 14);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(CANVAS_WIDTH);
    }
  });

  it('keeps y within canvas height', () => {
    for (let i = 0; i < 44; i++) {
      const { y } = computePosition(i, 44, 14);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(CANVAS_HEIGHT);
    }
  });

  it('handles single-item list (total=1) without NaN', () => {
    const pos = computePosition(0, 1, 14);
    expect(Number.isNaN(pos.x)).toBe(false);
    expect(Number.isNaN(pos.y)).toBe(false);
  });
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function renderBoard(props?: React.ComponentProps<typeof SpotlightBoard>) {
  return await render(
    <I18nProvider>
      <SpotlightBoard {...props} />
    </I18nProvider>,
  );
}

// ─── SpotlightBoard rendering tests ──────────────────────────────────────────

describe('SpotlightBoard', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the section title "SPOTLIGHT BOARD"', async () => {
    const { getByText } = await renderBoard();
    getByText('SPOTLIGHT BOARD');
  });

  it('renders the section label "Sun* Annual Awards 2025"', async () => {
    const { getByText } = await renderBoard();
    getByText('Sun* Annual Awards 2025');
  });

  it('renders totalKudos label with default 388', async () => {
    const { getByText } = await renderBoard();
    getByText('388 KUDOS');
  });

  it('renders custom totalKudos value', async () => {
    const { getByText } = await renderBoard({ totalKudos: 512 });
    getByText('512 KUDOS');
  });

  it('does not show empty state when loading', async () => {
    const { queryByText } = await renderBoard({ loading: true, names: [] });
    expect(queryByText('Chưa có dữ liệu')).toBeNull();
  });

  it('shows "Chưa có dữ liệu" when names is empty', async () => {
    const { getByText } = await renderBoard({ names: [] });
    getByText('Chưa có dữ liệu');
  });

  it('renders name nodes from mock data', async () => {
    const { getByText } = await renderBoard({
      names: SPOTLIGHT_MOCK_NAMES.slice(0, 3),
    });
    getByText('Đỗ Hoàng Hiệp');
    getByText('Dương Thúy An');
    getByText('Mai Phương Thúy');
  });

  it('clears highlight when search input is emptied', async () => {
    jest.useFakeTimers();
    const { getByPlaceholderText } = await renderBoard();
    const input = getByPlaceholderText('Tìm kiếm');

    fireEvent.changeText(input, 'Hiệp');
    jest.advanceTimersByTime(350);

    fireEvent.changeText(input, '');
    jest.advanceTimersByTime(350);

    expect(input.props.value).toBe('');
  });

  it('has at least 40 items in SPOTLIGHT_MOCK_NAMES', () => {
    expect(SPOTLIGHT_MOCK_NAMES.length).toBeGreaterThanOrEqual(40);
  });

  it('all mock names have positive weight and non-empty name', () => {
    SPOTLIGHT_MOCK_NAMES.forEach(({ name, weight }) => {
      expect(weight).toBeGreaterThan(0);
      expect(name.length).toBeGreaterThan(0);
    });
  });
});
