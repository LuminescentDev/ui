# Luminescent UI for React

Use this package with React 19. Install matching versions of `react` and
`react-dom` in your application so the components share the same React
runtime as the renderer.

React components use normal event callbacks and React nodes in place of Qwik
callbacks and named slots.

## Navigation

`Nav` accepts `start`, `center`, `end`, `hamburger`, and `mobile` content.
Use `innerProps`, `panelProps`, and `mobileNavProps` to customize the main bar,
hamburger panel, and mobile bar. `floating`, `fixed`, `noblur`, `nohamburger`, and
`nodismiss` control the layout and behavior.

Open the hamburger menu and press Tab to reach its links. Moving focus to
the mobile bar or outside the menu closes it. Add `nav-ignore-dismiss` to a
control to keep the menu open when using it, or set `nodismiss` to disable
automatic dismissal for the whole menu.

## Sidebar

`Sidebar` stays visible on large screens and scrolls when its content exceeds
the viewport. The default sidebar sits flush against the left edge. Use
`floating` for a rounded panel with a margin and `position="right"` for the
right edge. Place the panel after the main content in a flex row for that layout.

```tsx
<Sidebar floating position="right" title="Settings" aria-label="Settings">
  <a href="#theme">Theme</a>
</Sidebar>
```

## Tabs

Set `permanent: true` on a tab to hide its delete button. `tabProps` customizes
each tab container. `renderBefore(tab)` and `renderAfter(tab)` add content around
its label. `onClick(tab)`, `onDelete(tab)`, and `onPlus(event)` handle actions.

Left and Right move focus between tab labels and wrap at either end. Home and
End move to the first and last label. Press Enter or Space to select a tab.
Add and delete buttons remain reachable with Tab.

## Select menus and dropdowns

`SelectMenu` supports `renderBefore(value)`, `renderAfter(value)`, and
`renderOption(value)` for options with `custom: true`. `btnProps` applies to
option buttons. Use `dropdownBefore`, `dropdownAfter`, `extraContent`, and
`customDropdownButton` to customize the trigger and panel. A supplied `value`
controls the selection. Update it in `onChange`.

To require a choice, put a placeholder with `value: ''` first and pass
`selectProps={{ required: true }}`. If the menu is the first invalid field on
submit, focus moves to its trigger and the browser’s validation message appears
beside it. Choosing a value or resetting the form clears the message.

Use stable option values for lists that refresh while the menu is open.
Keyboard focus follows the highlighted value when options move. If that value
disappears, focus returns to the selection without firing `onChange`.

Press Enter or Space to open a `Dropdown`, including a hover menu. Tab moves
through the panel. Escape closes one menu at a time and returns focus to its
trigger. Set `nocloseonclick` to disable automatic dismissal on clicks and
focus leaving. `outerContent` renders alongside the trigger, outside the panel.

## Color picker

`ColorPicker` supports `opacity`, `horizontal`, `showInput`, custom `colors`, and
`preview="left" | "right" | "top" | "bottom" | "full"`. Opacity can be adjusted
by dragging or with the arrow, Home, and End keys. `onInput(color)` receives hex
colors, including alpha when applicable. Randomization remains available when
`showInput={false}`.

## Hover tilt

```tsx
import { Hoverable } from '@luminescent/ui-react';

<div className="lum-card" {...Hoverable}>
  Hover over me
</div>;
```

## Validation

Run `pnpm nx run @luminescent/ui-react:build` and
`pnpm nx run @luminescent/ui-react:test` from the workspace root.
