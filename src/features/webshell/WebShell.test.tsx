import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler } from 'react-native';

import { WebShell } from './WebShell';

const mockGoBack = jest.fn();
const mockReload = jest.fn();
let lastProps: Record<string, any> = {};
jest.mock('react-native-webview', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- jest.mock no permite imports de módulo dentro de la fábrica */
  const React = require('react');
  const { View } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  const MockWebView = React.forwardRef((props: Record<string, unknown>, ref: React.Ref<unknown>) => {
    lastProps = props;
    React.useImperativeHandle(ref, () => ({ goBack: mockGoBack, reload: mockReload }));
    return <View testID="webview" />;
  });
  MockWebView.displayName = 'MockWebView';
  return { WebView: MockWebView };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));

beforeEach(() => jest.clearAllMocks());

describe('WebShell', () => {
  it('C015-1 abre la web en un WebView identificado como la app', async () => {
    await render(<WebShell url="https://plany.bioviva.world" />);
    expect(screen.getByTestId('webview')).toBeTruthy();
    expect(lastProps.source).toEqual({ uri: 'https://plany.bioviva.world' });
    expect(lastProps.applicationNameForUserAgent).toMatch(/^PlanyApp\//);
    expect(lastProps.allowFileAccess).toBe(false);
  });

  it('C015-3 atrás de Android regresa en el WebView si puede', async () => {
    const spy = jest.spyOn(BackHandler, 'addEventListener');
    await render(<WebShell url="https://plany.bioviva.world" />);
    await act(async () => lastProps.onNavigationStateChange({ canGoBack: true }));
    const handler = spy.mock.calls.at(-1)![1] as () => boolean;
    expect(handler()).toBe(true);
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('C015-4 sin conexión muestra aviso y reintenta', async () => {
    await render(<WebShell url="https://plany.bioviva.world" />);
    await act(async () => lastProps.onError({ nativeEvent: { description: 'net::ERR_INTERNET_DISCONNECTED' } }));
    expect(screen.getByText('Sin conexión')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(mockReload).toHaveBeenCalled();
  });
});
