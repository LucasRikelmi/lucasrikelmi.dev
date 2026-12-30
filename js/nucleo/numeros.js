// Contas usadas por toda animação: limites, interpolação e curvas de aceleração

export const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const trecho = (v, a, b) => limita((v - a) / (b - a));

export const mistura = (a, b, t) => a + (b - a) * t;

export const suave = (t) => t * t * (3 - 2 * t);

export const freia = (t) => 1 - Math.pow(1 - t, 3);

export const acelera = (t) => t * t * t;

export const PI = Math.PI;

export const fase = (v, a, b, f = suave) => f(trecho(v, a, b));

export const milhar = (n) => Math.round(n).toLocaleString("pt-BR");
