
export type NormalizedFileResult = {
  file?: File;
  url?: string;
};

// Esta función es segura para el servidor porque no usa 'instanceof File'.
export function normalizeFileInput(input: any): NormalizedFileResult {
  // Caso 1: ya es URL válida
  if (typeof input === 'string' && input.startsWith('http')) {
    return { url: input };
  }

  // Caso 2: Es un objeto que parece un archivo (seguro para SSR)
  if (typeof input === 'object' && input !== null && typeof input.name === 'string' && typeof input.size === 'number') {
    return { file: input as File };
  }

  // Caso 3: input vacío o inválido (undefined, null, [], etc.)
  return {};
}
