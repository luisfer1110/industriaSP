import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecoverPage from '@/app/(public)/recover/page';

async function flush() { return new Promise((r) => setTimeout(r, 0)); }

describe('RecoverPage', () => {
  it('valida el email antes de enviar', async () => {
    render(<RecoverPage />);
    const submit = screen.getByRole('button', { name: /enviar instrucciones/i });
    await userEvent.click(submit);
    await flush();
    expect(screen.getByText(/email inválido/i)).toBeInTheDocument();
  });

  it('renderiza el título y descripción', () => {
    render(<RecoverPage />);
    expect(screen.getByRole('heading', { name: /recuperar contraseña/i })).toBeInTheDocument();
    expect(screen.getByText(/ingresa tu correo/i)).toBeInTheDocument();
  });
});