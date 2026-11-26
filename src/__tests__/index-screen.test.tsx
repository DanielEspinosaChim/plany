import { render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from '@/app/index';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe('pantalla raíz', () => {
  it('C001-2 renderiza "Plany" en el preset nativo (android)', async () => {
    expect(Platform.OS).toBe('android');
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <HomeScreen />
      </SafeAreaProvider>,
    );
    expect(screen.getByText('Plany')).toBeTruthy();
  });
});
