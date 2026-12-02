// Linha do tempo da cena, em fração da rolagem (0 a 1)
export const FASES = {
  entra: [0, 0.1],
  direita: [0.1, 0.3],
  textoEsq: [0.18, 0.42],
  esquerda: [0.42, 0.62],
  textoDir: [0.5, 0.7],
  centro: [0.66, 0.76],
  explode: [0.78, 1],
} as const;
