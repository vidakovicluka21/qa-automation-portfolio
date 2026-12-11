# Accessibility testing

## Objective

Check keyboard order and accessible names on a small HTML form that the test itself creates.

## Scope

One spec. The document is injected with `page.setContent`. Sauce Demo is not opened.

The checks cover accessible name and Tab / Shift+Tab focus on that sample. They do not certify WCAG conformance for any application.

## Test approach

The form has an email input, a password input, and a button, each labeled by visible text. The spec uses `getByLabel` and `getByRole`, then sends Tab and Shift+Tab.

Playwright's accessibility assertions used here are `toHaveAccessibleName` and `toBeFocused`. `@axe-core/playwright` is not installed.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Local login form keyboard navigation | Email, Password, and Login expose those accessible names. Tab focuses email, then password, then the button. Shift+Tab returns focus to password. | [keyboard-navigation.spec.ts](../tests/ui/accessibility/keyboard-navigation.spec.ts) |

## Design decisions

- The local document gives the test a fixed set of controls and labels.
- The sample uses real `<label>` text so the accessible name comes from the label, which is the behavior under test.
- The same locator style appears in the reliability demo. This spec adds focus order. That spec adds field values. They are different checks on similar HTML.

## Implementation examples

```ts
await expect(page.getByLabel('Email')).toHaveAccessibleName('Email');
await page.keyboard.press('Tab');
await expect(page.getByLabel('Email')).toBeFocused();
```

## Execution commands

```bash
npx playwright test tests/ui/accessibility/keyboard-navigation.spec.ts --project=chromium
```

The default regression also runs it on Firefox and WebKit.

## Limitations

- No Sauce Demo page is included: not the login form, not the menu, not checkout.
- No axe rule scan and no screen-reader session.
- A passing run does not mean the portfolio or Sauce Demo meets WCAG.
- Focus is not tested after a validation error, because this form has no validation.

## Related source files

- [tests/ui/accessibility/keyboard-navigation.spec.ts](../tests/ui/accessibility/keyboard-navigation.spec.ts)
- [Test reliability](test-reliability.md)
