# 🚀 Deploy Backend en Vercel - Guía Rápida

## 📋 Pre-requisitos
- ✅ Cuenta en Vercel (con plan Pro)
- ✅ Cuenta en GitHub
- ✅ PostgreSQL database (Vercel Postgres, Neon, o Supabase)
- ✅ OpenAI API Key

---

## 🔧 Paso 1: Preparar PostgreSQL Database

Vercel no incluye PostgreSQL gratis, pero puedes usar:

### Opción A: Vercel Postgres (Recomendado - incluido en Pro)
1. Ve a tu proyecto en Vercel
2. Click en **"Storage"**
3. Click **"Create Database"**
4. Selecciona **"Postgres"**
5. Nombra: `arkcutt-db`
6. Click **"Create"**
7. Copia la `POSTGRES_PRISMA_URL`

### Opción B: Neon (Gratis)
1. Ve a https://neon.tech
2. Crea cuenta y nuevo proyecto
3. Nombra: `arkcutt`
4. Copia la connection string
5. Formato: `postgresql://user:pass@host/dbname?sslmode=require`

### Opción C: Supabase (Gratis)
1. Ve a https://supabase.com
2. Nuevo proyecto: `arkcutt`
3. Ve a Settings → Database
4. Copia "Connection string" (URI)

---

## 📦 Paso 2: Subir Backend a GitHub

```bash
cd backend

# Inicializar git (si no existe)
git init

# Asegurar que .env NO se suba
echo ".env" >> .gitignore

# Añadir archivos
git add .

# Commit
git commit -m "feat: Backend con AI SDK listo para Vercel"

# Crear repo en GitHub (hazlo manualmente en github.com)
# Nombre: arkcutt-backend
# Visibilidad: Private

# Conectar con GitHub (reemplaza TU_USUARIO)
git remote add origin https://github.com/TU_USUARIO/arkcutt-backend.git
git branch -M main
git push -u origin main
```

---

## 🌐 Paso 3: Deploy en Vercel

### 3.1 Importar Proyecto
1. Ve a https://vercel.com/dashboard
2. Click **"Add New"** → **"Project"**
3. Selecciona tu repo **"arkcutt-backend"**
4. Click **"Import"**

### 3.2 Configurar Proyecto
- **Framework Preset**: Other
- **Root Directory**: `./` (dejar vacío)
- **Build Command**: `npm run vercel-build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 3.3 Variables de Entorno
Click en **"Environment Variables"** y añade:

```env
NODE_ENV=production
DATABASE_URL=<TU_POSTGRES_CONNECTION_STRING>
JWT_SECRET=<GENERA_UNA_CLAVE_SEGURA>
OPENAI_API_KEY=<TU_OPENAI_API_KEY>
CORS_ORIGIN=http://localhost:3002
DEFAULT_TAX_RATE=0.21
DEFAULT_CURRENCY=EUR
AI_MODEL=gpt-4o-mini
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4000
```

**IMPORTANTE para JWT_SECRET:**
```bash
# En tu terminal, genera una clave segura:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3.4 Deploy
1. Click **"Deploy"**
2. Espera 2-3 minutos
3. Vercel te dará una URL tipo: `https://arkcutt-backend.vercel.app`

---

## 🗄️ Paso 4: Inicializar Base de Datos

Una vez desplegado:

### Opción A: Desde Vercel CLI
```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Link al proyecto
vercel link

# Ejecutar comando
vercel env pull .env.local
npx prisma db push --schema=./prisma/schema.prisma
```

### Opción B: Manualmente
1. Conecta a tu PostgreSQL con un cliente (pgAdmin, TablePlus, etc.)
2. Ejecuta el schema manualmente
3. O usa Prisma Studio:
   ```bash
   DATABASE_URL="tu_connection_string" npx prisma db push
   DATABASE_URL="tu_connection_string" npx tsx prisma/seed.ts
   ```

---

## ✅ Paso 5: Verificar Deployment

### Health Check
```bash
curl https://TU-PROYECTO.vercel.app/health
```

Deberías ver:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0",
  "environment": "production"
}
```

### Test Login
```bash
curl -X POST https://TU-PROYECTO.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@arkcutt.com",
    "password": "Demo123!@#"
  }'
```

Si funciona, recibirás un token ✅

---

## 🔗 Paso 6: Conectar Frontend (localhost:3002)

En tu frontend local, actualiza la URL del API:

### Ubicación típica del config en frontend:
```typescript
// src/config/api.ts o similar
export const API_URL = 'https://TU-PROYECTO.vercel.app/api';
```

### O si usas .env en el frontend:
```env
# .env o .env.local
VITE_API_URL=https://TU-PROYECTO.vercel.app/api
```

### Actualizar CORS en Backend
Si cambias el puerto del frontend, actualiza en Vercel:
1. Ve a tu proyecto en Vercel
2. Settings → Environment Variables
3. Edita `CORS_ORIGIN` → `http://localhost:3002`
4. Redeploy (Deployments → ... → Redeploy)

---

## 🔄 Auto-Deploy Configurado

Cada vez que hagas `git push` a `main`:
- Vercel detectará el cambio
- Rebuildeará automáticamente
- Desplegará la nueva versión
- Sin downtime (zero-downtime deployment)

---

## 📊 Monitoreo en Vercel

### Ver Logs
1. Ve a tu proyecto en Vercel
2. Click en **"Deployments"**
3. Click en el deployment activo
4. Ve a **"Functions"** o **"Logs"**

### Métricas Disponibles
- Request count
- Response time
- Error rate
- Bandwidth usage

---

## 🐛 Troubleshooting

### Error: "Database connection failed"
```bash
# Verifica la connection string
# Debe incluir ?sslmode=require al final
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
```

### Error: "Prisma client not generated"
```bash
# Asegúrate que vercel-build ejecute:
npm run vercel-build
# Esto corre: prisma generate && tsc
```

### Error: "CORS not allowing localhost"
```bash
# En Vercel env vars:
CORS_ORIGIN=http://localhost:3002

# Luego redeploy
```

### Error: "Function timeout"
```bash
# En vercel.json añade:
{
  "functions": {
    "api/index.js": {
      "maxDuration": 30
    }
  }
}
```

---

## 💡 Tips para Vercel

### 1. Serverless Functions
- Cada request crea una función serverless
- Cold starts pueden ser lentos (~1-2s primera vez)
- Solución: Usa Vercel Pro para "warm functions"

### 2. Límites del Free Tier
- 100 GB bandwidth/mes
- 100 horas serverless/mes
- No persistent storage

### 3. Logs
- Logs se limpian después de 24 horas
- Usa servicio externo (Sentry, LogRocket) para producción

### 4. Environment Variables
- Separa por entorno: Production, Preview, Development
- No expongas secrets en el código

---

## 🔐 Checklist de Seguridad

- [ ] JWT_SECRET único y aleatorio (32+ caracteres)
- [ ] API Keys en Environment Variables
- [ ] CORS configurado correctamente
- [ ] .env en .gitignore
- [ ] PostgreSQL con SSL habilitado
- [ ] Rate limiting activado

---

## 📈 Escalabilidad

### Si necesitas más potencia:
1. **Vercel Pro** ($20/mes por miembro)
   - Edge Functions
   - Advanced Analytics
   - 1TB bandwidth
   - Mejores cold starts

2. **Database Escalable**
   - Neon Pro: Autoscaling
   - Supabase Pro: Mejores conexiones
   - Vercel Postgres: Integración nativa

---

## ✅ Checklist Final

Antes de continuar:
- [ ] Backend subido a GitHub
- [ ] Proyecto creado en Vercel
- [ ] Variables de entorno configuradas
- [ ] Deploy exitoso
- [ ] Database inicializada (prisma db push)
- [ ] Health check responde OK
- [ ] Login de prueba funciona
- [ ] URL del backend guardada
- [ ] CORS permite localhost:3002

---

## 🎯 URL Final

**Backend en Vercel**: `https://TU-PROYECTO.vercel.app`

**Siguiente paso**: Configurar frontend en localhost:3002 para usar esta URL

---

## 🆘 Necesitas Ayuda?

1. Revisa logs en Vercel Dashboard
2. Consulta https://vercel.com/docs
3. GitHub Issues del proyecto
4. Soporte Vercel (si tienes Pro)

---

**¡Listo para conectar con tu frontend en localhost:3002!** 🚀
