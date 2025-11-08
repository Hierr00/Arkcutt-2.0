# 🚀 Guía de Inicio Rápido - Arkcutt Backend

## ⚡ Setup en 5 minutos

### 1. Instalar Dependencias
```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno
```bash
cp .env.example .env
```

Edita `.env` y configura lo mínimo necesario:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/arkcutt"
OPENAI_API_KEY=sk-your-openai-key
JWT_SECRET=any-random-secret-key
```

### 3. Configurar Base de Datos

**Opción A: PostgreSQL Local**
```bash
# Crear database en PostgreSQL
createdb arkcutt

# Push schema
npm run db:push

# Seed con datos demo
npm run db:seed
```

**Opción B: Docker**
```bash
# Levantar PostgreSQL con Docker
docker-compose up -d postgres

# Esperar unos segundos y luego
npm run db:push
npm run db:seed
```

### 4. Iniciar Servidor
```bash
npm run dev
```

¡Listo! El servidor está en `http://localhost:3000`

## 🧪 Probar el Sistema

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Login con usuario demo
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@arkcutt.com",
    "password": "Demo123!@#"
  }'
```

Guarda el `accessToken` que te devuelve.

### 3. Crear un presupuesto
```bash
curl -X POST http://localhost:3000/api/budgets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  -d '{
    "name": "Presupuesto Prueba",
    "clientName": "Cliente Test",
    "projectDescription": "Corte láser de piezas"
  }'
```

### 4. Chatear con la IA
```bash
curl -X POST http://localhost:3000/api/chat/sync \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  -d '{
    "message": "Necesito crear un presupuesto para corte láser de 10 piezas"
  }'
```

## 📱 Integrar con Frontend

En tu frontend Vite + React:

```typescript
// src/config/api.ts
export const API_URL = 'http://localhost:3000/api';

// src/lib/api-client.ts
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Ejemplo de uso en React:
```typescript
// Login
const { data } = await apiClient.post('/auth/login', {
  email: 'demo@arkcutt.com',
  password: 'Demo123!@#'
});

localStorage.setItem('accessToken', data.data.accessToken);

// Obtener presupuestos
const { data: budgets } = await apiClient.get('/budgets');

// Chat con IA
const { data: response } = await apiClient.post('/chat/sync', {
  message: 'Hola, necesito ayuda con un presupuesto'
});
```

## 🐳 Usar con Docker

```bash
# Levantar todo el stack (PostgreSQL + Redis + Backend)
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Parar todo
docker-compose down
```

## 🔧 Scripts Útiles

```bash
# Desarrollo con hot-reload
npm run dev

# Build para producción
npm run build

# Ejecutar producción
npm start

# Ver base de datos (Prisma Studio)
npm run db:studio

# Limpiar y resetear DB
npx prisma migrate reset

# Generar tipos de Prisma
npm run db:generate
```

## 📊 Estructura de Datos

### Usuario Demo
- Email: `demo@arkcutt.com`
- Password: `Demo123!@#`
- Rol: ADMIN

### Templates Disponibles
1. **Corte Láser** - €0.80/min
2. **Impresión 3D** - €0.50/g
3. **Fresado CNC** - €45/h

## 🤖 Capacidades del Agente IA

El agente puede:
- ✅ Crear y modificar presupuestos
- ✅ Añadir partidas automáticamente
- ✅ Calcular precios basados en parámetros
- ✅ Analizar archivos CAD (DXF, STL, STEP)
- ✅ Buscar proveedores externos
- ✅ Exportar a Holded
- ✅ Sugerir optimizaciones de costos

### Ejemplos de prompts:

```
"Necesito un presupuesto para corte láser de 5 piezas en acero de 3mm"

"¿Cuánto costaría imprimir en 3D una pieza de 80 gramos en PLA?"

"Añade una partida de material: tablero DM de 100x80cm a 9.17€"

"Busca proveedores de filamento PLA en España"

"Exporta este presupuesto a Holded como factura"
```

## 🎯 Próximos Pasos

1. **Configurar Holded**: Añade tu `HOLDED_API_KEY` en `.env`
2. **Subir archivos CAD**: Implementa el endpoint de upload
3. **WebSockets**: Para chat en tiempo real
4. **Testing**: Añade tests con Jest
5. **CI/CD**: Configura deploy automático

## 🆘 Troubleshooting

### Error: "Database connection failed"
- Verifica que PostgreSQL esté corriendo
- Comprueba el `DATABASE_URL` en `.env`
- Prueba: `psql $DATABASE_URL`

### Error: "Invalid API key"
- Verifica que `OPENAI_API_KEY` esté configurada
- Comprueba que la key sea válida
- Prueba con otra key si es necesario

### Error: "Port 3000 already in use"
- Cambia `PORT=3001` en `.env`
- O mata el proceso: `lsof -ti:3000 | xargs kill`

## 📚 Más Información

- [README completo](./README.md)
- [Documentación API](./API.md)
- [Arquitectura](./ARCHITECTURE.md)

---

**¿Necesitas ayuda?** Abre un issue en GitHub o contacta a soporte@arkcutt.com
