/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { SelectMenu } from '../src/components/elements/SelectMenu';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it('keeps the trigger and options from submitting a form or tabbing through every value', async () => {
  const { html } = await renderToString(
    <form>
      <SelectMenu
        id="example"
        type="submit"
        name="choice"
        values={[
          { name: 'One', value: 1 },
          { name: 'Zero', value: 0 },
        ]}
        value={0}
        panelProps={{ id: 'choices' }}
      />
    </form>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  const buttons = html.match(/<button\b[^>]*>/g) ?? [];
  expect(buttons).toHaveLength(3);
  for (const button of buttons) expect(button).toContain('type="button"');
  expect(buttons[0]).toContain('aria-controls="choices"');
  expect(buttons[0]).toContain('aria-haspopup="listbox"');
  expect(buttons[0]).not.toMatch(/tabindex="-1"/i);
  for (const option of buttons.slice(1)) {
    expect(option).toContain('role="option"');
    expect(option).toMatch(/tabindex="-1"/i);
  }
  expect(buttons[2]).toContain('aria-selected="true"');
});

it('preserves tab stops when the panel is not a listbox', async () => {
  const { html } = await renderToString(
    <SelectMenu
      panelProps={{ role: 'dialog' }}
      values={[{ name: 'One', value: 1 }]}
    />,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  expect(html).toContain('role="dialog"');
  expect(html).toContain('role="option"');
  expect(html).not.toMatch(/<button\b[^>]*tabindex="-1"/i);
});

it('keeps a required placeholder available for native validation without adding a tab stop', async () => {
  const { html } = await renderToString(
    <SelectMenu
      aria-invalid="false"
      aria-errormessage="server-error"
      values={[
        { name: 'Choose a value', value: '' },
        { name: 'One', value: 1 },
      ]}
      selectProps={{ required: true }}
    />,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  const select = html.match(/<select\b[^>]*>/)?.[0];
  expect(select).toMatch(/\brequired\b/);
  expect(select).toMatch(/tabindex="-1"/i);
  expect(select).toContain('aria-hidden="true"');
  expect(select).toContain('sr-only');
  expect(select).not.toMatch(/class="[^"]*\shidden\b/);
  const trigger = html.match(/<button\b[^>]*>/)?.[0];
  expect(trigger).toContain('aria-invalid="false"');
  expect(trigger).toContain('aria-errormessage="server-error"');
  expect(html).not.toContain('role="alert"');
});
