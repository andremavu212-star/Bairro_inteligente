export default function NaoEncontrada() {
  return (
    <div className="mx-auto max-w-md space-y-3 py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-suave">Confirma o endereço ou volta ao início.</p>
      <a href="/" className="font-semibold text-azul">Voltar ao início</a>
    </div>
  );
}