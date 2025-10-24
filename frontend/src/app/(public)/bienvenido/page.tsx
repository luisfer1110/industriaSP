export default function BienvenidoPage() {
  return (
    <div className="max-w-md mx-auto text-center">
      <h1 className="text-3xl font-bold mb-4">Bienvenido a IndustriaSP</h1>
      <p className="text-gray-600 mb-6">Para continuar con tu compra, crea una cuenta o inicia sesión.</p>
      <div className="flex items-center justify-center gap-3">
        <a href="/register" className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Registrarse</a>
        <a href="/login" className="inline-flex items-center rounded-md bg-gray-800 px-4 py-2 text-white hover:bg-gray-900">Iniciar sesión</a>
      </div>
    </div>
  );
}