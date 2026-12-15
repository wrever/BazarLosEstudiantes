# Complemento al Informe de Avance 1 — Bazar Los Estudiantes

**Uso:** pegar / reemplazar en el documento Word/PDF del informe las secciones indicadas.  
**Sitio en producción:** https://bazarlosestudiantes.vercel.app  
**Contacto oficial del bazar:** +56 9 5420 0362 (WhatsApp y teléfono).

---

## A) Completar Alternativa 3 (sitio web a medida) — celdas en blanco

### Ventajas / limitaciones (si quedó incompleto)

**Ventajas (Alternativa 3):**
1. Cubre los RF de prioridad alta (catálogo, categorías, búsqueda, disponibilidad, login, productos e inventario) en un solo sistema.
2. Interfaz simple, pensada para una encargada que no usa un sistema formal de inventario.
3. Integra catálogo público e inventario en la misma base de datos (sin doble digitación).
4. Costos anuales compatibles con el presupuesto referencial de $50.000 CLP usando planes gratuitos + dominio .cl.
5. Control total del código, respaldos exportables y despliegue propio (Vercel + Supabase).

**Limitaciones (Alternativa 3):**
1. Requiere renovar el dominio anualmente (~$8.000–$15.000 CLP).
2. En plan gratuito, los respaldos de base de datos se hacen de forma manual (export / dump).
3. Tras la entrega académica, hace falta un responsable de mantenimiento básico (actualizaciones y soporte a Sandra).

### Tabla 5 — Completar columna Alternativa 3

| Aspecto | Alternativa 3 — Sitio web a medida |
|---------|-------------------------------------|
| Catálogo público | Sí: listado, categorías, búsqueda, detalle y disponibilidad |
| Control de inventario | Sí: entradas, salidas, ajustes, historial y stock bajo |
| Acceso administrativo | Sí: autenticación (NextAuth) y panel privado |
| Costo inicial (estimado) | Dominio .cl (~$10.000) + desarrollo académico $0 |
| Costo anual (estimado) | ≈ $10.000–$15.000 CLP (solo dominio; hosting y DB gratis) |
| Dificultad de uso | Baja–media: panel simple, pocas pantallas |
| Tiempo de implementación | Medio: acorde al plazo académico del equipo |
| Dependencia | Baja: Vercel + Supabase (planes free) + dominio propio |
| Principal riesgo | Caducidad del dominio o límites del plan free si crece el tráfico |

### Tabla 9 — Notas A3 (escala 1–5)

| Criterio | A3 |
|----------|----|
| Cobertura de requerimientos (RF-01 a RF-10) | **5** |
| Facilidad de uso | **4** |
| Costo anual | **5** (bajo presupuesto con free + dominio) |
| Mantenibilidad y control | **4** |
| Seguridad y respaldo | **4** |
| Adaptabilidad móvil | **5** |
| Viabilidad en el plazo | **4** |

### Tabla 10 — Ponderado A3 (nota × peso / 100) → aporte

| Criterio | Peso | A3 nota | Aporte |
|----------|------|---------|--------|
| Cobertura | 25% | 5 | **1,25** |
| Facilidad de uso | 20% | 4 | **0,80** |
| Costo anual | 20% | 5 | **1,00** |
| Mantenibilidad | 10% | 4 | **0,40** |
| Seguridad y respaldo | 10% | 4 | **0,40** |
| Adaptabilidad móvil | 5% | 5 | **0,25** |
| Viabilidad en el plazo | 10% | 4 | **0,40** |
| **Total A3** | 100% | — | **4,50** |

Comparación orientativa: A1 ≈ 3,25 · A2 ≈ 3,30 · **A3 ≈ 4,50** → se selecciona la Alternativa 3.

---

## B) Tabla 11 — Aspectos económicos (presupuesto ≤ $50.000 CLP)

Escenario adoptado: **todo en plan gratuito** salvo el dominio .cl.

| Ítem | Observación | Monto referencial (CLP) |
|------|-------------|-------------------------|
| Presupuesto mencionado por la clienta | Tope referencial | $50.000 |
| Desarrollo e implementación | Equipo académico | $0 |
| Hosting / despliegue web | **Vercel Hobby (Free)** | $0 |
| Base de datos | **Supabase Free** (PostgreSQL) | $0 |
| Dominio .cl | NIC Chile / registrar .cl (aprox. anual) | **$10.000** |
| HTTPS / SSL | Incluido en Vercel | $0 |
| Tecnologías y licencias | Next.js, React, TypeScript, Prisma, shadcn (open source) | $0 |
| Respaldos | Manuales (export SQL / dashboard Supabase) en plan Free | $0 |
| Capacitación inicial | Equipo del proyecto | $0 |
| Mantenimiento posterior (1er año, básico) | Voluntario / equipo (sin costo de licencia) | $0 |
| **TOTAL ESTIMADO PRIMER AÑO** | Dentro del presupuesto | **≈ $10.000** |
| Holgura vs. $50.000 | Remanente disponible | ≈ $40.000 |

> Nota: si en el futuro se necesita más capacidad, se puede evaluar Supabase Pro o Vercel Pro **solo si** el negocio lo requiere; **no es necesario** para la primera versión ni para cumplir el presupuesto.

---

## C) Reemplazar sección 2.4 — Análisis costo/beneficio (versión ≤ $50 mil)

**Borrar** el párrafo que menciona “Vercel Pro + Supabase Free” y la nota “(borrar esta y poner la version con maximo 50 mil…)”.  
**Pegar:**

La evaluación económica considera los recursos necesarios para publicar el sitio del Bazar Los Estudiantes **sin superar el presupuesto referencial de $50.000 CLP**.

Se adopta un escenario de operación basado en servicios gratuitos:

| Concepto | Descripción | Costo estimado | Periodicidad | Beneficio |
|----------|-------------|----------------|--------------|-----------|
| Dominio .cl | Nombre propio del sitio (ej. bazarlosestudiantes.cl) | ~$10.000 | Anual | Identidad y confianza del negocio |
| Hosting | Vercel Hobby (Free) | $0 | — | Publicación HTTPS y despliegues |
| Base de datos | Supabase Free (PostgreSQL) | $0 | — | Productos, inventario, usuarios |
| Desarrollo | Equipo académico | $0 | — | Sistema a medida según RF/RNF |
| **Total año 1** | | **~$10.000** | Anual | Sistema operativo bajo presupuesto |

**Análisis.** Con un gasto anual cercano a $10.000 CLP (solo dominio), el proyecto deja holgura respecto a los $50.000 mencionados por la clienta. Los beneficios (catálogo consultable, control de stock, panel simple y contacto por WhatsApp +56 9 5420 0362) se obtienen sin suscripciones mensuales tipo Shopify. El principal costo recurrente es la renovación del dominio; el resto se mantiene en planes free mientras el volumen de uso lo permita.

---

## D) Ajuste sección 2.5 — Consideraciones técnicas (coherencia free)

**Reemplazar** el final que dice “En ambos escenarios se mantiene Vercel Pro…” por:

En relación con la infraestructura, el escenario de producción adoptado es:

- **Vercel Hobby (Free):** alojamiento y despliegue del frontend/backend Next.js.  
- **Supabase Free:** PostgreSQL, autenticación de datos vía Prisma y bucket opcional de imágenes.  
- **Dominio .cl (~$10.000/año):** único ítem de costo fijo previsto el primer año.  

Se descarta, para la primera versión, el uso de Vercel Pro o Supabase Pro, porque elevarían el costo anual por sobre lo necesario y no son requisito para cumplir RF-01 a RF-15. Los respaldos se realizan de forma **manual** (exportación periódica de la base), coherente con RNF-06 en un presupuesto acotado.

URL actual de demostración: https://bazarlosestudiantes.vercel.app

---

## E) CAPÍTULO 5 — CODIFICACIÓN (texto completo para pegar)

### 5.1 Tecnología

El sistema web **Bazar Los Estudiantes** se implementó con el siguiente stack, alineado a las consideraciones técnicas del Capítulo 2 y al presupuesto acotado:

| Capa | Tecnología | Uso en el proyecto |
|------|------------|--------------------|
| Lenguaje | TypeScript | Tipado estático en frontend y backend |
| Framework | Next.js 15 (App Router) | Rutas públicas, panel admin y Server Actions |
| UI | React 19, Tailwind CSS 4, shadcn/ui | Interfaces adaptables (PC y móvil) |
| Auth | NextAuth.js 4 (Credentials + JWT) | Acceso exclusivo de la administradora |
| ORM | Prisma 6 | Modelo de datos y consultas |
| Base de datos | PostgreSQL en Supabase (Free) | Productos, categorías, movimientos, negocio, usuarios |
| Validación | Validaciones en Server Actions (+ Zod donde aplique) | Precios, stock, teléfonos |
| Despliegue | Vercel (Hobby / Free) | Publicación en https://bazarlosestudiantes.vercel.app |
| Almacenamiento de imágenes | Supabase Storage o `/public/uploads` | Fotos de productos |

Esta elección permite cubrir el catálogo público y el panel de inventario **sin costos de licencia**, manteniendo el gasto anual cercano al dominio .cl.

### 5.2 Control de versiones

El código fuente se versiona con **Git** y se publica en un repositorio remoto (GitHub), con la rama principal `main` como línea de producción.

Buenas prácticas aplicadas:

1. Commits descriptivos por funcionalidad (catálogo, inventario, auth, despliegue).  
2. Variables sensibles (`.env`, claves de Supabase/Vercel) **fuera** del repositorio (`.gitignore`).  
3. Despliegue a Vercel vinculado al proyecto, de modo que los cambios en `main` puedan promoverse a producción.  
4. Documentación operativa en `README.md` y `MEMORIA.md` (arranque local, stack y notas del proyecto).

### 5.3 Código fuente y demostración

**Repositorio:** proyecto `BazarLosEstudiantes` (GitHub / entorno del equipo).  

**Demostración en línea:** https://bazarlosestudiantes.vercel.app  

**Accesos de prueba (panel):**

- URL admin: https://bazarlosestudiantes.vercel.app/admin/login  
- Usuario seed (cambiar en producción): definido en variables de entorno (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

**Funciones demostrables:**

1. Catálogo público con categorías, búsqueda y disponibilidad.  
2. Detalle de producto y contacto WhatsApp **+56 9 5420 0362**.  
3. Login y panel: productos, inventario (entradas/salidas/ajustes), historial, datos del negocio.  
4. Validaciones: stock no negativo; teléfono/WhatsApp solo numéricos; mensajes claros ante errores.

**Estructura principal del código:**

```
src/app/(shop)/     → catálogo, detalle, contacto
src/app/admin/      → panel administrativo
src/components/     → UI (shadcn) y formularios
prisma/             → esquema y seed
```

Con esto se cumple el entregable de codificación: tecnología documentada, control de versiones y demostración funcional del sistema.

---

## F) Checklist de coherencia (para nota 7)

- [ ] Alternativa 3 completada en texto y tablas (A3).  
- [ ] Costos año 1 ≈ $10.000 (dominio), resto $0, total ≪ $50.000.  
- [ ] No hablar de Vercel Pro / Supabase Pro como escenario base.  
- [ ] Capítulo 5 (5.1–5.3) redactado y alineado al sistema real.  
- [ ] Contacto del negocio: **+56 9 5420 0362**.  
- [ ] URL de demo: https://bazarlosestudiantes.vercel.app  
- [ ] Actualizar índice / numeración de tablas si el Word lo requiere.
