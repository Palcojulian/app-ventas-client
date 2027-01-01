/** Pesos colombianos: $1.500,00. */
export const dinero = (valor: number | string | null | undefined): string => {
    const numero = Number(valor ?? 0);
    const [enteros, decimales] = Math.abs(numero).toFixed(2).split('.');
    return `${numero < 0 ? '-' : ''}$${enteros.replace(/\B(?=(\d{3})+$)/g, '.')},${decimales}`;
};

/** Lee un valor escrito como 12350, 12.350 o 12.350,50. Devuelve null si no es válido. */
export const leerDinero = (texto: string): number | null => {
    const limpio = texto.replace(/[$\s]/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpio)) {
        return Number(limpio.replaceAll('.', '').replace(',', '.'));
    }
    return /^\d+([.,]\d{1,2})?$/.test(limpio) ? Number(limpio.replace(',', '.')) : null;
};

export const sinAcentos = (texto: string): string =>
    texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
