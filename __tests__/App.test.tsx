/**
 * @format
 */

import React from 'react';
import { StatusBar, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

import App from '../App';

test('does not show status or the old offline tagline', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }

  expect(
    renderer.root.findAll(
      node =>
        node.type === Text &&
        (node.props.children === 'ONLINE' || node.props.children === 'OFFLINE'),
    ),
  ).toHaveLength(0);
  expect(
    renderer.root.findAll(
      node =>
        node.type === Text &&
        node.props.children === 'Works offline. No account needed.',
    ),
  ).toHaveLength(0);
});

test('settings no longer shows a share app action', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }
  const appRenderer = renderer;
  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'tab-settings' }).props.onPress();
  });

  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'Rate us',
    ),
  ).toHaveLength(1);
  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'Share app',
    ),
  ).toHaveLength(0);
  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'About us',
    ),
  ).toHaveLength(1);
  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'Privacy policy',
    ),
  ).toHaveLength(1);
});

test('quick conversions open the converter with the selected pair', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }
  const appRenderer = renderer;

  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'tab-quick' }).props.onPress();
  });

  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'Quick conversions',
    ),
  ).toHaveLength(1);
  expect(
    appRenderer.root.findAll(
      node =>
        node.type === Text &&
        typeof node.props.children === 'string' &&
        node.props.children.includes('0.621371'),
    ),
  ).toHaveLength(1);

  await ReactTestRenderer.act(() => {
    appRenderer.root
      .findByProps({ testID: 'quick-km-to-mi' })
      .props.onPress();
  });

  expect(
    appRenderer.root.findByProps({ testID: 'tab-convert' }).props
      .accessibilityState.selected,
  ).toBe(true);
  expect(
    appRenderer.root.findByProps({ accessibilityLabel: 'Value to convert' })
      .props.value,
  ).toBe('1');
  expect(
    appRenderer.root.findByProps({ accessibilityLabel: 'Converted value 0.62137119' }),
  ).toBeDefined();
});

test('settings switches between light and dark appearance', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }
  const appRenderer = renderer;

  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'tab-settings' }).props.onPress();
  });
  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'theme-dark' }).props.onPress();
  });

  expect(
    appRenderer.root.findByProps({ testID: 'theme-dark' }).props
      .accessibilityState.selected,
  ).toBe(true);
  expect(appRenderer.root.findByType(StatusBar).props.barStyle).toBe(
    'light-content',
  );
});

test('about and privacy policy actions open separate screens', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }
  const appRenderer = renderer;

  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'tab-settings' }).props.onPress();
  });
  await ReactTestRenderer.act(() => {
    appRenderer.root
      .findByProps({ accessibilityLabel: 'About us' })
      .props.onPress();
  });
  expect(
    appRenderer.root.findAll(
      node =>
        node.type === Text &&
        typeof node.props.children === 'string' &&
        node.props.children.includes('simple unit converter'),
    ),
  ).toHaveLength(1);

  await ReactTestRenderer.act(() => {
    appRenderer.root
      .findByProps({ accessibilityLabel: 'Back to settings' })
      .props.onPress();
  });
  await ReactTestRenderer.act(() => {
    appRenderer.root
      .findByProps({ accessibilityLabel: 'Privacy policy' })
      .props.onPress();
  });
  expect(
    appRenderer.root.findAll(
      node =>
        node.type === Text &&
        typeof node.props.children === 'string' &&
        node.props.children.includes('does not collect or share personal'),
    ),
  ).toHaveLength(1);
});

test('rate us opens its own screen', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App renderer was not created.');
  }
  const appRenderer = renderer;

  await ReactTestRenderer.act(() => {
    appRenderer.root.findByProps({ testID: 'tab-settings' }).props.onPress();
  });
  await ReactTestRenderer.act(() => {
    appRenderer.root
      .findByProps({ accessibilityLabel: 'Rate us' })
      .props.onPress();
  });

  expect(
    appRenderer.root.findAll(
      node => node.type === Text && node.props.children === 'Rate Unitlix',
    ),
  ).toHaveLength(1);
  expect(
    appRenderer.root.findAll(
      node =>
        node.type === Text && node.props.children === 'Rate on Google Play',
    ),
  ).toHaveLength(1);
  expect(
    appRenderer.root.findAll(node => node.props.testID === 'tab-convert'),
  ).toHaveLength(0);
});
