# Bazar Los Estudiantes

Sitio web sencillo: **catálogo público** + **panel de administración e inventario** para el bazar de Sandra (Apoquindo 7490, Las Condes).

Contexto del proyecto y notas de trabajo: `MEMORIA.md`.

## Stack

- Next.js 15 (App Router) + TypeScript
- Prisma + Supabase (Postgres)
- NextAuth (credenciales)
- Vercel (producción)

**Producción:** https://bazarlosestudiantes.vercel.app

## Arranque

```bash
npm install
cp .env.example .env   # completa URLs de Supabase + secrets
npx prisma generate
npm run db:seed        # solo si hace falta
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Panel: [http://localhost:3000/admin](http://localhost:3000/admin)

En el panel puedes gestionar productos, ventas, inventario, datos del negocio y la contraseña en **Cuenta**. Cuando se concreta una venta, por ejemplo por WhatsApp, se registra en **Ventas**: baja el stock y queda el movimiento. Ahí también se filtran las ventas del día, de la semana, del mes o de un mes elegido.

Credenciales por defecto (seed):

- Correo: `sandra@bazar.local`
- Contraseña: `sandra123`

## Respaldo

Usa backups de Supabase (Dashboard → Database → Backups) o `pg_dump` con la connection string.
