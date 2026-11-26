import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './Button';

describe('Button', () => {
  it('C001-8 primary llama onPress una vez', async () => {
    const onPress = jest.fn();
    await render(<Button variant="primary" label="Reservar" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Reservar' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('C001-8 disabled no llama onPress', async () => {
    const onPress = jest.fn();
    await render(<Button variant="primary" label="Reservar" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole('button', { name: 'Reservar' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('C001-8 ghost llama onPress una vez', async () => {
    const onPress = jest.fn();
    await render(<Button variant="ghost" label="Cancelar" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('C001-8 disabled se expone como deshabilitado en accesibilidad', async () => {
    await render(<Button label="Reservar" onPress={jest.fn()} disabled />);
    expect(screen.getByRole('button', { name: 'Reservar' })).toBeDisabled();
  });
});
