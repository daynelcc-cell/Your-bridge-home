-- YOUR BRIDGE HOME
-- Referencias del mercado informal cubano consultadas en elTOQUE.
-- Fecha de referencia: 18/12/2026, 09:47 (hora de Cuba).
-- Ejecutar manualmente en Supabase SQL Editor. Solo actualiza filas existentes.

UPDATE public.tasas
SET valor_cup = CASE UPPER(TRIM(codigo))
  WHEN 'USD' THEN 970.00
  WHEN 'EUR' THEN 1010.00
  WHEN 'CAD' THEN 627.37
  WHEN 'MXN' THEN 52.05
  WHEN 'ZELLE' THEN 989.76
  WHEN 'CLA' THEN 931.14
  ELSE valor_cup
END
WHERE UPPER(TRIM(codigo)) IN ('USD','EUR','CAD','MXN','ZELLE','CLA');

-- Comprobación
SELECT codigo, moneda, valor_cup, activo
FROM public.tasas
WHERE UPPER(TRIM(codigo)) IN ('USD','EUR','CAD','MXN','ZELLE','CLA')
ORDER BY codigo;
