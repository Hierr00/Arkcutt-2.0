# 🚀 Guía de Deployment - Arkcutt Backend

## 📋 Pre-requisitos

- Cuenta en Render.com
- Cuenta en GitHub
- API Key de OpenAI o Anthropic

---

## 🔧 Paso 1: Preparar Repositorio en GitHub

### 1.1 Crear repositorio en GitHub
1. Ve a https://github.com/new
2. Nombre: `arkcutt-backend`
3. Descripción: `Backend profesional para copiloto de presupuestos con IA`
4. Visibilidad: **Private** (recomendado)
5. Click en "Create repository"

### 1.2 Subir código a GitHub
```bash
cd backend

# Inicializar git (si no está inicializado)
git init

# Añadir archivos
git add .

# Commit inicial
git commit -m "Initial commit: Arkcutt Backend con AI SDK"

# Conectar con GitHub (reemplaza con tu URL)
git remote add origin https://github.com/TU_USUARIO/arkcutt-backend.git

# Subir código
git branch -M main
git push -u origin main
```

---

## 🌐 Paso 2: Deploy en Render

### 2.1 Crear cuenta en Render
1. Ve a https://render.com
2. Regístrate con GitHub

### 2.2 Crear PostgreSQL Database
1. En Render Dashboard, click **"New +"**
2. Selecciona **"PostgreSQL"**
3. Configuración:
   - **Name**: `arkcutt-db`
   - **Database**: `arkcutt`
   - **User**: `arkcutt`
   - **Region**: Frankfurt (o el más cercano)
   - **Plan**: **Free**
4. Click **"Create Database"**
5. **IMPORTANTE**: Guarda la "Internal Database URL" que aparece

### 2.3 Crear Web Service
1. En Render Dashboard, click **"New +"**
2. Selecciona **"Web Service"**
3. Conecta tu repositorio GitHub `arkcutt-backend`
4. Configuración:
   - **Name**: `arkcutt-backend`
   - **Region**: Frankfurt (mismo que la BD)
   - **Branch**: `main`
   - **Runtime**: Node
   - **Build Command**:
     ```
     npm install && npx prisma generate && npm run build
     ```
   - **Start Command**:
     ```
     npm start
     ```
   - **Plan**: **Free**

### 2.4 Configurar Variables de Entorno
En la sección "Environment Variables", añade:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=<PEGA_AQUI_LA_INTERNAL_DATABASE_URL>
JWT_SECRET=<GENERA_UNA_CLAVE_ALEATORIA_SEGURA>
OPENAI_API_KEY=<TU_OPENAI_API_KEY>
CORS_ORIGIN=https://arkcutt-frontend.vercel.app
DEFAULT_TAX_RATE=0.21
DEFAULT_CURRENCY=EUR
AI_MODEL=gpt-4o-mini
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4000
```

**Generadores útiles:**
- JWT Secret: https://randomkeygen.com/ (Fort Knox Password)
- O ejecuta: `openssl rand -base64 32`

### 2.5 Deploy
1. Click **"Create Web Service"**
2. Render empezará a deployar automáticamente
3. Espera 3-5 minutos

### 2.6 Ejecutar Migraciones
Una vez desplegado:
1. Ve a tu servicio en Render
2. Click en **"Shell"** (terminal)
3. Ejecuta:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

---

## ✅ Verificar Deployment

### Health Check
```bash
curl https://arkcutt-backend.onrender.com/health
```

Deberías ver:
```json
{
  "status": "ok",
  "timestamp": "...",
  "version": "1.0.0",
  "environment": "production"
}
```

### Test de Login
```bash
curl -X POST https://arkcutt-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@arkcutt.com",
    "password": "Demo123!@#"
  }'
```

---

## 🔄 Auto-Deploy

Render está configurado para auto-deploy:
- Cada vez que hagas `git push` a `main`
- Render detectará cambios y redesplegará automáticamente

---

## 📊 Monitoreo

### Logs en Render
1. Ve a tu servicio
2. Click en **"Logs"**
3. Verás logs en tiempo real

### Métricas
- CPU usage
- Memory usage
- Request count
- Response times

---

## 🐛 Troubleshooting

### Error: "Database connection failed"
- Verifica que `DATABASE_URL` esté correcta
- Usa la **Internal Database URL**, no la External

### Error: "Build failed"
- Revisa los logs de build
- Verifica que `package.json` tenga todos los scripts

### Error: "Application failed to respond"
- Verifica que el puerto sea 3000
- Revisa logs para ver errores de inicio

### Error: "Prisma client error"
- Asegúrate de ejecutar `npx prisma generate` en build
- Re-deploy si es necesario

---

## 💡 Tips de Producción

### 1. Variables de Entorno Sensibles
- Nunca subas `.env` a GitHub
- Usa Render Environment Variables
- Rota secrets regularmente

### 2. Monitoreo
- Configura alertas en Render
- Usa servicio externo como Sentry
- Monitorea logs diariamente

### 3. Backups
- Render hace backups automáticos de PostgreSQL
- Considera backup manual semanal

### 4. Escalabilidad
- Free tier tiene límites
- Actualiza a Starter ($7/mes) para mejor performance
- Database también tiene límites en free tier

---

## 🔐 Seguridad

### Checklist de Seguridad
- ✅ JWT_SECRET único y aleatorio
- ✅ CORS configurado correctamente
- ✅ API Keys en variables de entorno
- ✅ Rate limiting activado
- ✅ Helmet headers configurados
- ✅ Input validation en todos los endpoints

---

## 📈 Siguiente Nivel

### Actualizar a Plan Paid
Beneficios:
- Sin cold starts
- Más memoria y CPU
- Backups automáticos
- SSL incluido
- Soporte prioritario

### Redis para Caché
Si necesitas mejor performance:
1. Crear Redis instance en Render
2. Añadir `REDIS_URL` a env vars
3. El código ya está preparado

---

## 🆘 Soporte

Si tienes problemas:
1. Revisa logs en Render
2. Consulta https://render.com/docs
3. Abre issue en GitHub del proyecto
4. Contacta a soporte@arkcutt.com

---

## ✅ Checklist Final

Antes de marcar como completo:
- [ ] Repositorio en GitHub creado
- [ ] PostgreSQL database creada en Render
- [ ] Web service desplegado en Render
- [ ] Variables de entorno configuradas
- [ ] Migraciones ejecutadas (`db push`)
- [ ] Seed ejecutado (datos demo)
- [ ] Health check funciona
- [ ] Login de prueba funciona
- [ ] URL de backend guardada para frontend

---

**URL del Backend**: `https://TU-SERVICIO.onrender.com`

**Siguiente paso**: Deploy del frontend en Vercel
