'use client';

// Esta función es un placeholder y no se utiliza activamente.
// La lógica de impresión se maneja directamente en los componentes
// que la necesitan para asegurar un contexto correcto.

export const handlePrint = () => {
    if (typeof window !== 'undefined') {
        window.print();
    }
};
