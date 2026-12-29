import { describe, expect, it } from 'vitest';
import { readDescription } from './description.js';

const PARAGRAPH = 'The wells move at night. '.repeat(12).trim();

describe('readDescription', () => {
  it('keeps a short description whole', () => {
    const { short, full, isLong } = readDescription('One line.\n\nAnother.');

    expect(short).toEqual([{ text: 'One line.' }, { text: 'Another.' }]);
    expect(short).toEqual(full);
    expect(isLong).toBe(false);
  });

  it('turns marked lines into headings', () => {
    const { full } = readDescription('Intro.\r\n\r\n###The plot\r\nIt begins.');

    expect(full).toEqual([
      { text: 'Intro.' },
      { heading: 'The plot' },
      { text: 'It begins.' },
    ]);
  });

  it('stops a long description after a few paragraphs', () => {
    const { short, full, isLong } = readDescription(
      Array(6).fill(PARAGRAPH).join('\n\n'),
    );

    expect(short.length).toBeLessThan(full.length);
    expect(isLong).toBe(true);
  });

  it('never ends the short version on a heading', () => {
    const { short } = readDescription(
      `${PARAGRAPH}\n${PARAGRAPH}\n###Next part\n${PARAGRAPH}\n${PARAGRAPH}`,
    );

    expect(short.at(-1).heading).toBeUndefined();
  });

  it('cuts one huge paragraph between words', () => {
    const { short, isLong } = readDescription(Array(6).fill(PARAGRAPH).join(' '));

    expect(isLong).toBe(true);
    expect(short).toHaveLength(1);
    expect(short[0].text).toMatch(/\w…$|\.…$/);
    expect(short[0].text.length).toBeLessThan(540);
  });
});
