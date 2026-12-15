# Memoria del proyecto — Bazar Los Estudiantes

## Qué es este proyecto

Sitio web sencillo para el **Bazar Los Estudiantes** (Sandra Freire), local en Av. Apoquindo 7490, Las Condes.

- **Público:** catálogo digital de productos (sin pago en línea).
- **Privado:** panel para que Sandra gestione productos e inventario.
- **Contacto oficial:** +56 9 5420 0362 (WhatsApp / teléfono).

## Stack

- Next.js 15 + TypeScript + Prisma + Supabase Postgres
- NextAuth, Tailwind 4, shadcn/ui
- Deploy: Vercel → https://bazarlosestudiantes.vercel.app

## Costos (informe)

Presupuesto clienta ≈ $50.000 CLP. Escenario base: Vercel Free + Supabase Free + dominio .cl ≈ **$10.000/año**.

## Cómo correr

```bash
npm install
npx prisma generate
npm run db:seed
npm run dev
```

Ver `docs/INFORME_COMPLEMENTO_CAP5_Y_COSTOS.md` para el Capítulo 5 y tablas económicas.

## Panel admin

- Login: `/admin/login`
- Productos, inventario, movimientos, datos del negocio y cambio de contraseña en `/admin/cuenta`
- Credenciales por defecto del seed: `sandra@bazar.local` / `sandra123`
