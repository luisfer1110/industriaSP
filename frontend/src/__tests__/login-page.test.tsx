import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/(public)/login/page';

// Utilidad para esperar a que las promesas internas terminen
async function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

describe('LoginPage', () => {
  it('muestra validaciones cuando el formulario está vacío', async () => {
    render(<LoginPage />);
    const submit = screen.getByRole('button', { name: /iniciar sesión/i });
    await userEvent.click(submit);
    // Espera a que React Hook Form procese
    await flush();
    expect(screen.getByText(/email inválido/i)).toBeInTheDocument();
    expect(screen.getByText(/mínimo 6 caracteres/i)).toBeInTheDocument();
  });

  it('permite marcar "Recordar credenciales"', async () => {
    render(<LoginPage />);
    const remember = screen.getByLabelText(/recordar credenciales/i);
    await userEvent.click(remember);
    expect((remember as HTMLInputElement).checked).toBe(true);
  });

  it('renderiza enlace de recuperación de contraseña', () => {
    render(<LoginPage />);
    const link = screen.getByRole('link', { name: /recuperar contraseña/i });
    expect(link).toHaveAttribute('href');
  });
});