import { fireEvent, render, screen } from '@testing-library/react-native';

import { Calendar } from './Calendar';

describe('Calendar', () => {
  it('C013-5 elegir un día disponible lo selecciona; un día bloqueado no se puede elegir', async () => {
    const onChange = jest.fn();
    const blocked = (iso: string) => (iso < '2027-01-10' ? 'Muy pronto' : null);
    await render(<Calendar label="Fecha" value="2027-01-15" onChange={onChange} disabledReason={blocked} />);
    expect(screen.getByText('Enero 2027')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '2027-01-20' }));
    expect(onChange).toHaveBeenCalledWith('2027-01-20');
    await fireEvent.press(screen.getByRole('button', { name: '2027-01-05' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(screen.getByText('Febrero 2027')).toBeTruthy();
  });
});
