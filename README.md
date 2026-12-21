# Semillero

Inventario de semillas para un huerto pequeño. Proyecto independiente de demostración hecho con **Umi 4, React, TypeScript y Ant Design**. No incluye código de otros proyectos.

- Alta, edición, borrado con confirmación y búsqueda por variedad o nota. Ajuste de sobres con − y + sin abrir el editor.
- Filtros de familia y existencias; validación y detección de nombres duplicados.
- Vista de tabla en escritorio y tarjetas en móvil.
- Datos iniciales ficticios y persistencia en localStorage. Sin cuentas, API ni sincronización entre navegadores.

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

Las rutas usan hash y los recursos de compilación son relativos para servir `dist/` desde un subdirectorio.

## Organización del código

- `src/seeds.ts`: reglas del inventario y lectura de los datos guardados; sin React.
- `src/hooks/useInventory.ts`: estado del inventario, operaciones y persistencia. El estado visible solo cambia cuando el navegador confirma la escritura.
- `src/hooks/useSeedFilters.ts`: búsqueda y filtros combinados.
- `src/components/`: formulario, inventario adaptable y control de sobres.
- `src/pages/index.tsx`: integra las piezas en la pantalla principal.
