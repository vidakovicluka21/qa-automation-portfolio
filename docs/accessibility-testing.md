# Accessibility testing

## Objective

Check keyboard order, accessible names, and login error behavior on Sauce Demo and a controlled form.

## Scope

The controlled spec injects HTML with `page.setContent`. The storefront spec opens the Sauce Demo login with a fresh browser context.

## Test approach

Both specs use `toHaveAccessibleName` and `toBeFocused` while tabbing through the form. The Sauce Demo spec also submits empty credentials with Enter and checks the required-field alert and the button's retained focus.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Local login form keyboard navigation | Email, Password, and Login expose those accessible names. Tab focuses email, then password, then the button. Shift+Tab returns focus to password. | [keyboard-navigation.spec.ts](../tests/ui/accessibility/keyboard-navigation.spec.ts) |
| Sauce Demo login keyboard navigation and validation | Username, Password, and Login expose those accessible names. Tab and Shift+Tab move between controls, and Enter produces a username-required alert while Login retains focus. | [sauce-demo-login-keyboard.spec.ts](../tests/ui/accessibility/sauce-demo-login-keyboard.spec.ts) |

## Design decisions

- The local document gives the test a fixed set of controls and labels.
- The sample uses real `<label>` text so the accessible name comes from the label, which is the behavior under test.
- The same locator style appears in the reliability demo. This spec adds focus order. That spec adds field values. They are different checks on similar HTML.
- The Sauce Demo keyboard check uses Playwright's built-in assertions. The one-off audit uses axe-core without adding a repository dependency or a recurring gate against the public site.

## Third-party accessibility observations

A one-off axe-core 4.10.3 inspection in Chromium reported zero violations for the WCAG A and AA rules selected by the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa` tags. The inspected states were login, login with an empty-username error, and signed-in inventory. This is a point-in-time scan of three states.

## Implementation examples

```ts
await expect(page.getByLabel('Email')).toHaveAccessibleName('Email');
await page.keyboard.press('Tab');
await expect(page.getByLabel('Email')).toBeFocused();
```

## Execution commands

```bash
npx playwright test tests/ui/accessibility
```

The default regression also runs it on Firefox and WebKit.

## Limitations

- The default suite samples the Sauce Demo login. Screen reader announcements, menu navigation, and checkout accessibility are outside its scope.
- The automated assertions and one-off audit cover a subset of WCAG verification.

## Related source files

- [tests/ui/accessibility/keyboard-navigation.spec.ts](../tests/ui/accessibility/keyboard-navigation.spec.ts)
- [tests/ui/accessibility/sauce-demo-login-keyboard.spec.ts](../tests/ui/accessibility/sauce-demo-login-keyboard.spec.ts)
- [Test reliability](test-reliability.md)
