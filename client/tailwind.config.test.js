// @vitest-environment node
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';

import tailwindConfig from './tailwind.config.js';

describe('tailwind content scan', () => {
  let generatedCss;

  beforeAll(async () => {
    const result = await postcss([tailwindcss(tailwindConfig)]).process(
      '@tailwind utilities;',
      { from: undefined },
    );
    generatedCss = result.css;
  });

  it('leaves out classes used only by files directly in src/test', () => {
    expect(generatedCss).not.toContain('--tailwind-probe-marker');
  });

  it('keeps classes used by app pages', () => {
    expect(generatedCss).toContain('.text-content-muted');
  });
});
