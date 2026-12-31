export interface ComponentPropDoc {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ComponentSlotDoc {
  name: string;
  description: string;
}

export interface ComponentDocEntry {
  id: string;
  name: string;
  category: 'Tailwind Components' | 'Qwik / React Components';
  description: string;
  props?: ComponentPropDoc[];
  slots?: ComponentSlotDoc[];
  qwikCode: string;
  reactCode: string;
}

interface ExampleSource extends ComponentDocEntry {
  qwikSetup?: string;
  reactSetup?: string;
}

const catalog: ExampleSource[] = [
  {
    id: 'classes',
    name: 'LumClasses',
    category: 'Tailwind Components',
    description:
      'Core Luminescent UI CSS classes and design tokens built on Tailwind CSS v4.',
    qwikCode: `<div class="lum-card lum-bg-lum-card-bg rounded-lum p-4">
  <p class="text-lum-text-secondary text-sm">Design System Token Example</p>
</div>`,
    reactCode: `<div className="lum-card lum-bg-lum-card-bg rounded-lum p-4">
  <p className="text-lum-text-secondary text-sm">Design System Token Example</p>
</div>`,
  },
  {
    id: 'button',
    name: 'LumBtn',
    category: 'Tailwind Components',
    description:
      'Luminescent UI button utility classes providing consistent button variants, hover states, and padding options.',
    qwikCode: `<button type="button" class="lum-btn lum-bg-blue-600 rounded-lum-2 p-2">
  Click Me
</button>`,
    reactCode: `<button type="button" className="lum-btn lum-bg-blue-600 rounded-lum-2 p-2">
  Click Me
</button>`,
  },
  {
    id: 'card',
    name: 'LumCard',
    category: 'Tailwind Components',
    description:
      'Card container styling with glassmorphic background blur and gradient border utilities.',
    qwikCode: `<div class="lum-card border-gradient-1 p-4">
  <h3 class="text-lg font-bold">Card Title</h3>
  <p>Card content text</p>
</div>`,
    reactCode: `<div className="lum-card border-gradient-1 p-4">
  <h3 className="text-lg font-bold">Card Title</h3>
  <p>Card content text</p>
</div>`,
  },
  {
    id: 'input',
    name: 'LumInput',
    category: 'Tailwind Components',
    description:
      'Styled form inputs, textareas, and select menus with unified focus rings and background colors.',
    qwikCode: `<input class="lum-input" aria-label="Search" placeholder="Search" />`,
    reactCode: `<input className="lum-input" aria-label="Search" placeholder="Search" />`,
  },
  {
    id: 'anchor',
    name: 'Anchor',
    category: 'Qwik / React Components',
    description:
      'Header title wrapper component providing auto-generated scroll anchor links.',
    props: [
      {
        name: 'id',
        type: 'string',
        description: 'Unique element ID for the anchor scroll target',
      },
    ],
    qwikCode: `<Anchor id="my-section">
  <h2 id="my-section" class="text-2xl font-bold">My Section Title</h2>
</Anchor>`,
    reactCode: `<Anchor id="my-section">
  <h2 id="my-section" className="text-2xl font-bold">My Section Title</h2>
</Anchor>`,
  },
  {
    id: 'button-container',
    name: 'ButtonContainer',
    category: 'Qwik / React Components',
    description:
      'Flex container for grouping interactive buttons and links with consistent spacing, rounding, and hover styles.',
    props: [
      {
        name: 'class / className',
        type: 'ClassList | string',
        description: 'Additional CSS class list for custom positioning',
      },
    ],
    qwikCode: `<ButtonContainer>
  <button type="button" class="lum-btn lum-bg-transparent">Button 1</button>
  <button type="button" class="lum-btn lum-bg-transparent">Button 2</button>
</ButtonContainer>`,
    reactCode: `<ButtonContainer>
  <button type="button" className="lum-btn lum-bg-transparent">Button 1</button>
  <button type="button" className="lum-btn lum-bg-transparent">Button 2</button>
</ButtonContainer>`,
  },
  {
    id: 'color-picker',
    name: 'ColorPicker',
    category: 'Qwik / React Components',
    description:
      'Drag to choose a color, or Tab through saturation, brightness, hue and optional opacity. Use arrow keys to adjust each channel, Home for its minimum and End for its maximum.',
    props: [
      {
        name: 'value',
        type: 'string',
        description: 'Current color string (e.g. #3b82f6)',
      },
      {
        name: 'onInput$ / onInput',
        type: '(color: string) => void',
        description: 'Receive the selected hex color',
      },
      {
        name: 'showInput',
        type: 'boolean',
        default: 'true',
        description:
          'Show the hex field. Keyboard controls remain available when hidden.',
      },
      {
        name: 'opacity',
        type: 'boolean',
        default: 'false',
        description: 'Include the alpha channel',
      },
    ],
    qwikSetup: "const color = useSignal('#3b82f6');",
    reactSetup: "const [color, setColor] = useState('#3b82f6');",
    qwikCode: `<ColorPicker
  value={color.value}
  onInput$={(next) => (color.value = next)}
/>`,
    reactCode: `<ColorPicker value={color} onInput={setColor} />`,
  },
  {
    id: 'dropdown',
    name: 'Dropdown',
    category: 'Qwik / React Components',
    description:
      'Press Enter or Space to open a dropdown, including a hover menu. Tab moves through the panel. Escape closes the innermost menu and returns focus to its trigger.',
    props: [
      {
        name: 'id',
        type: 'string',
        description: 'Unique identifier for the dropdown',
      },
      {
        name: 'align',
        type: "'left' | 'right' | 'center'",
        description: 'Alignment of the dropdown panel relative to trigger',
      },
      {
        name: 'hover',
        type: 'boolean',
        default: 'false',
        description: 'Open dropdown menu on hover instead of click',
      },
      {
        name: 'nocloseonclick',
        type: 'boolean',
        default: 'false',
        description: 'Keep the panel open on clicks and when focus leaves',
      },
      {
        name: 'top',
        type: 'boolean',
        default: 'false',
        description: 'Position panel above the trigger button',
      },
      {
        name: 'panelProps',
        type: "PropsOf<'div'>",
        description: 'Additional props for the dropdown panel container',
      },
    ],
    slots: [
      {
        name: 'dropdown',
        description: 'Content rendered inside the trigger button',
      },
      {
        name: 'default',
        description: 'Options rendered inside the dropdown panel',
      },
    ],
    qwikCode: `<Dropdown id="demo-dropdown" align="left">
  <span q:slot="dropdown">Open Dropdown</span>
  <button type="button" class="lum-btn lum-bg-transparent rounded-lum-1">Option 1</button>
  <button type="button" class="lum-btn lum-bg-transparent rounded-lum-1">Option 2</button>
</Dropdown>`,
    reactCode: `<Dropdown id="demo-dropdown" align="left" dropdown={<span>Open Dropdown</span>}>
  <button type="button" className="lum-btn lum-bg-transparent rounded-lum-1">Option 1</button>
  <button type="button" className="lum-btn lum-bg-transparent rounded-lum-1">Option 2</button>
</Dropdown>`,
  },
  {
    id: 'dropdown-button',
    name: 'DropdownButton',
    category: 'Qwik / React Components',
    description:
      'Interactive trigger button component for standalone or custom dropdown menus.',
    props: [
      {
        name: 'opened',
        type: 'boolean',
        description: 'Controls the active open indicator state',
      },
      {
        name: 'hover',
        type: 'boolean',
        description: 'Enables hover mode styling',
      },
    ],
    qwikSetup: 'const opened = useSignal(false);',
    reactSetup: 'const [opened, setOpened] = useState(false);',
    qwikCode: `<DropdownButton
  opened={opened.value}
  onClick$={() => (opened.value = !opened.value)}
>
  Dropdown Trigger
</DropdownButton>`,
    reactCode: `<DropdownButton
  opened={opened}
  onClick={() => setOpened((current) => !current)}
>
  Dropdown Trigger
</DropdownButton>`,
  },
  {
    id: 'label',
    name: 'Label',
    category: 'Qwik / React Components',
    description:
      'Form field wrapper component providing accessible labels and consistent spacing.',
    props: [
      {
        name: 'for / htmlFor',
        type: 'string',
        description: 'Target input element ID',
      },
      {
        name: 'label',
        type: 'string / ReactNode',
        description: 'Label text to display',
      },
    ],
    qwikCode: `<Label for="my-input" label="Username">
  <input id="my-input" class="lum-input" />
</Label>`,
    reactCode: `<Label htmlFor="my-input" label="Username">
  <input id="my-input" className="lum-input" />
</Label>`,
  },
  {
    id: 'nav',
    name: 'Nav',
    category: 'Qwik / React Components',
    description:
      'Responsive header with a hamburger menu and optional fixed mobile bar. Open the menu and press Tab to reach its links. Escape returns focus to the menu button.',
    props: [
      {
        name: 'fixed',
        type: 'boolean',
        description: 'Fix navigation bar at the top of the viewport',
      },
      {
        name: 'floating',
        type: 'boolean',
        description: 'Enable floating card layout style with margin',
      },
      {
        name: 'nohamburger',
        type: 'boolean',
        description: 'Hide the top-right hamburger menu button on mobile',
      },
      {
        name: 'nodismiss',
        type: 'boolean',
        default: 'false',
        description: 'Keep the menu open on clicks and when focus leaves',
      },
      {
        name: 'colorClass',
        type: 'ClassList | string',
        description: 'Custom background/border styling class',
      },
      {
        name: 'innerProps',
        type: "PropsOf<'div'>",
        description: 'Props for main inner navigation bar container',
      },
      {
        name: 'panelProps',
        type: "PropsOf<'div'>",
        description: 'Props for top hamburger menu dropdown container',
      },
      {
        name: 'mobileNavProps',
        type: "PropsOf<'div'>",
        description: 'Props for bottom fixed mobile navigation bar container',
      },
    ],
    slots: [
      {
        name: 'start',
        description: 'Left-aligned brand logo or title',
      },
      {
        name: 'center',
        description: 'Center navigation items',
      },
      {
        name: 'end',
        description: 'Right-aligned navigation links, search, or profile menu',
      },
      {
        name: 'hamburger',
        description:
          'Navigation items displayed inside the top hamburger dropdown menu',
      },
      {
        name: 'mobile',
        description:
          'Navigation items displayed inside the fixed bottom mobile navigation bar',
      },
    ],
    qwikCode: `<Nav floating>
  <a q:slot="start" href="/" class="lum-btn lum-bg-transparent">Brand</a>
  <a q:slot="end" href="/docs" class="lum-btn lum-bg-transparent">Docs</a>
  <button type="button" q:slot="hamburger" class="lum-btn lum-bg-transparent">Hamburger Menu Item</button>
  <button type="button" q:slot="mobile" class="lum-btn lum-bg-transparent">Mobile Bar Item</button>
</Nav>`,
    reactCode: `<Nav
  floating
  start={<a href="/" className="lum-btn lum-bg-transparent">Brand</a>}
  end={<a href="/docs" className="lum-btn lum-bg-transparent">Docs</a>}
  hamburger={<button type="button" className="lum-btn lum-bg-transparent">Hamburger Item</button>}
  mobile={<button type="button" className="lum-btn lum-bg-transparent">Mobile Item</button>}
/>`,
  },
  {
    id: 'number-input',
    name: 'NumberInput',
    category: 'Qwik / React Components',
    description:
      'Number field with increment and decrement buttons. Step buttons never submit the form. Mouse wheel behavior follows the browser’s native number input.',
    props: [
      {
        name: 'value',
        type: 'number',
        description: 'Current numeric value',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Minimum allowed numeric value',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Maximum allowed numeric value',
      },
      {
        name: 'step',
        type: 'number',
        default: '1',
        description:
          'Distance between valid values. With min 0, max 10 and step 3, the last button step is 9.',
      },
      {
        name: 'input',
        type: 'boolean',
        default: 'false',
        description: 'Show an editable field between the step buttons',
      },
      {
        name: 'onInput$ / onInput',
        type: 'Input event handler',
        description: 'Read the numeric value from the field when it changes',
      },
    ],
    qwikSetup: 'const count = useSignal(1);',
    reactSetup: 'const [count, setCount] = useState(1);',
    qwikCode: `<NumberInput
  input
  aria-label="Quantity"
  value={count.value}
  min={0}
  max={10}
  onInput$={(_, el) => (count.value = Number(el.value))}
/>`,
    reactCode: `<NumberInput
  input
  aria-label="Quantity"
  value={count}
  min={0}
  max={10}
  onInput={(event) => setCount(Number(event.currentTarget.value))}
/>`,
  },
  {
    id: 'range-input',
    name: 'RangeInput',
    category: 'Qwik / React Components',
    description:
      'Range slider with a thumb and value label that follow the native input.',
    props: [
      {
        name: 'value',
        type: 'number',
        description: 'Current slider value',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Minimum slider value',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Upper bound. The last selectable step may be lower.',
      },
      {
        name: 'step',
        type: "number | 'any'",
        description:
          'Step size from min. Defaults to 1. Use any for a continuous range.',
      },
      {
        name: 'onInput$ / onInput',
        type: 'Input event handler',
        description: 'Read the slider value as the thumb moves',
      },
    ],
    qwikSetup: 'const volume = useSignal(50);',
    reactSetup: 'const [volume, setVolume] = useState(50);',
    qwikCode: `<RangeInput
  aria-label="Volume"
  value={volume.value}
  min={0}
  max={100}
  onInput$={(_, el) => (volume.value = el.valueAsNumber)}
/>`,
    reactCode: `<RangeInput
  aria-label="Volume"
  value={volume}
  min={0}
  max={100}
  onInput={(event) => setVolume(event.currentTarget.valueAsNumber)}
/>`,
  },
  {
    id: 'select-menu',
    name: 'SelectMenu',
    category: 'Qwik / React Components',
    description:
      'A dropdown with a native form field. Press Enter, Space, Arrow Up or Arrow Down to focus the selected option. Move with the arrows, Home or End. Press Enter or Space to choose, or Escape to cancel. Tab moves to extra controls or leaves the menu.',
    props: [
      {
        name: 'values',
        type: 'Array<{ name: string, value: string | number }>',
        description:
          'Use stable values so keyboard focus follows an option when the list changes. If that option disappears, focus returns to the selection.',
      },
      {
        name: 'value',
        type: 'string | number',
        description: 'Currently selected option value',
      },
      {
        name: 'selectProps.required',
        type: 'boolean',
        description:
          'Start with an empty string as the placeholder value to require a choice. On submit, the first invalid menu receives focus and displays the native validation message.',
      },
      {
        name: 'onChange$ / onChange',
        type: 'Select change handler',
        description: 'Read the new selection from the native select',
      },
      {
        name: 'align',
        type: "'left' | 'right' | 'center'",
        description: 'Alignment of the select menu dropdown panel',
      },
    ],
    qwikSetup: "const selected = useSignal('1');",
    reactSetup: "const [selected, setSelected] = useState('1');",
    qwikCode: `<SelectMenu
  values={[
    { name: 'Option 1', value: '1' },
    { name: 'Option 2', value: '2' },
  ]}
  value={selected.value}
  onChange$={(_, el) => (selected.value = el.value)}
/>`,
    reactCode: `<SelectMenu
  values={[
    { name: 'Option 1', value: '1' },
    { name: 'Option 2', value: '2' },
  ]}
  value={selected}
  onChange={(event) => setSelected(event.currentTarget.value)}
/>`,
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    category: 'Qwik / React Components',
    description: 'Sticky navigation panel for large screens.',
    props: [
      {
        name: 'floating',
        type: 'boolean',
        description: 'Enable floating card layout style',
      },
      {
        name: 'position',
        type: "'left' | 'right'",
        default: "'left'",
        description: 'Side of the viewport the panel sticks to',
      },
    ],
    slots: [
      {
        name: 'title',
        description: 'Sidebar header title text or icon',
      },
      {
        name: 'default',
        description: 'Sidebar navigation items and links',
      },
    ],
    qwikCode: `<Sidebar aria-label="Navigation">
  <h3 q:slot="title" class="text-lg font-bold">Navigation</h3>
  <a class="lum-btn lum-bg-transparent" href="#link1">Link 1</a>
  <a class="lum-btn lum-bg-transparent" href="#link2">Link 2</a>
</Sidebar>`,
    reactCode: `<Sidebar title="Navigation" aria-label="Navigation">
  <a className="lum-btn lum-bg-transparent" href="#link1">Link 1</a>
  <a className="lum-btn lum-bg-transparent" href="#link2">Link 2</a>
</Sidebar>`,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'Qwik / React Components',
    description:
      'Horizontal tab strip component built on ButtonContainer for switching views with optional add (+) and delete (x) actions.',
    props: [
      {
        name: 'values',
        type: 'TabValue[]',
        description: 'Array of tab objects ({ name: string, value: string })',
      },
      {
        name: 'value',
        type: 'TabValue',
        description: 'Currently active tab object',
      },
      {
        name: 'onClick$ / onClick',
        type: '(tab: TabValue) => void',
        description: 'Tab selection click handler',
      },
      {
        name: 'onPlus$ / onPlus',
        type: 'Button click handler',
        description: 'Optional handler for add tab (+) button',
      },
      {
        name: 'onDelete$ / onDelete',
        type: '(tab: TabValue) => void',
        description: 'Optional handler for delete tab (x) button',
      },
    ],
    qwikSetup: `const tabs = [
  { name: 'Files', value: 'files' },
  { name: 'Changes', value: 'changes' },
];
const activeTab = useSignal(tabs[0]);`,
    reactSetup: `const tabs = [
  { name: 'Files', value: 'files' },
  { name: 'Changes', value: 'changes' },
];
const [activeTab, setActiveTab] = useState(tabs[0]);`,
    qwikCode: `<Tabs
  values={tabs}
  value={activeTab.value}
  onClick$={(tab) => (activeTab.value = tab)}
/>`,
    reactCode: `<Tabs values={tabs} value={activeTab} onClick={setActiveTab} />`,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    category: 'Qwik / React Components',
    description: 'Accessible switch toggle component for boolean options.',
    props: [
      {
        name: 'id',
        type: 'string',
        description: 'Unique toggle input element ID',
      },
      {
        name: 'checked',
        type: 'boolean',
        description: 'Controls the active checked toggle state',
      },
      {
        name: 'onChange$ / onChange',
        type: 'Checkbox change handler',
        description: 'Toggle change event callback',
      },
    ],
    qwikSetup: 'const enabled = useSignal(false);',
    reactSetup: 'const [enabled, setEnabled] = useState(false);',
    qwikCode: `<Toggle
  id="my-toggle"
  checked={enabled.value}
  onChange$={(e, el) => (enabled.value = el.checked)}
>
  Enable Option
</Toggle>`,
    reactCode: `<Toggle
  id="my-toggle"
  checked={enabled}
  onChange={(e) => setEnabled(e.target.checked)}
>
  Enable Option
</Toggle>`,
  },
];

function exampleBody(jsx: string, setup?: string) {
  const body = setup ? `${setup}\n\n` : '';
  return `${body}return (\n  ${jsx.replaceAll('\n', '\n  ')}\n);`
    .split('\n')
    .map((line) => line && `  ${line}`)
    .join('\n');
}

export const componentDocs: ComponentDocEntry[] = catalog.map(
  ({ qwikSetup, reactSetup, ...doc }) => {
    const component = doc.category === 'Qwik / React Components';
    const importUI = (framework: 'qwik' | 'react') =>
      component
        ? `import { ${doc.name} } from '@luminescent/ui-${framework}';\n`
        : '';
    return {
      ...doc,
      qwikCode: `import { component$${qwikSetup ? ', useSignal' : ''} } from '@qwik.dev/core';
${importUI('qwik')}
export default component$(() => {
${exampleBody(doc.qwikCode, qwikSetup)}
});`,
      reactCode:
        `${reactSetup ? "import { useState } from 'react';\n" : ''}${importUI('react')}
export default function Example() {
${exampleBody(doc.reactCode, reactSetup)}
}`.trimStart(),
    };
  }
);

/**
 * Generates clean, comprehensive Markdown documentation for AI/LLMs.
 */
export function generateLlmsTxt(): string {
  let md = `# Luminescent UI Documentation

> Complete component reference and API specifications for Luminescent UI (\`@luminescent/ui\`, \`@luminescent/ui-qwik\`, and \`@luminescent/ui-react\`).

## Quick Start & Installation

\`\`\`bash
# Install Qwik UI components
npm install @luminescent/ui-qwik @luminescent/ui

# Install React UI components
npm install @luminescent/ui-react @luminescent/ui
\`\`\`

## Component Catalog & API Reference

`;

  componentDocs.forEach((doc) => {
    md += `---

### ${doc.name} (\`#${doc.id}\`)
- **Category**: ${doc.category}
- **Description**: ${doc.description}

`;

    if (doc.props && doc.props.length > 0) {
      md += `#### Props\n| Prop | Type | Default | Description |\n| --- | --- | --- | --- |\n`;
      doc.props.forEach((p) => {
        const type = p.type.replaceAll('|', '\\|');
        md += `| \`${p.name}\` | \`${type}\` | \`${p.default ?? '-'}\` | ${p.description} |\n`;
      });
      md += `\n`;
    }

    if (doc.slots && doc.slots.length > 0) {
      md += `#### Slots\n| Slot Name | Description |\n| --- | --- |\n`;
      doc.slots.forEach((s) => {
        md += `| \`${s.name}\` | ${s.description} |\n`;
      });
      md += `\n`;
    }

    md += `#### Qwik Usage Example\n\`\`\`tsx\n${doc.qwikCode}\n\`\`\`\n\n`;

    md += `#### React Usage Example\n\`\`\`tsx\n${doc.reactCode}\n\`\`\`\n\n`;
  });

  return md.trim();
}
