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

## Seguridad y mantenimiento

- El inventario guardado se valida antes de mostrarlo: identificadores y nombres únicos, cantidades de 0 a 999 y límites de longitud. Si el almacenamiento no es válido, no se sobrescriben los datos.
- Umi se conserva y se fija en la versión 4.7.50. Se han aplicado sustituciones compatibles de Babel Runtime, Terser y la rama 1.x de path-to-regexp; el resto de ramas de path-to-regexp mantienen sus versiones compatibles.
- Comprobación del 25 de diciembre de 2026: `npm audit` pasó de 45 a 38 avisos (11 a 9 de gravedad alta; ninguno crítico). Los avisos restantes están asociados a dependencias transitivas de Umi. Se evitan actualizaciones mayores forzadas porque pueden romper el framework. Este resultado no es una certificación de seguridad.
- La demo usa datos ficticios; no debe almacenar datos sensibles. Sirve únicamente la compilación estática `dist/` y no expongas el servidor de desarrollo a Internet.

Para repetir las comprobaciones:

```bash
npm ci
npm audit
npm test
npm run typecheck
npm run build
```
