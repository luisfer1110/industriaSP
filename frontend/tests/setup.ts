import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock de next/navigation para evitar errores en pruebas
vi.mock('next/navigation', async () => {
  const actual = await vi.importActual<any>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
  };
});