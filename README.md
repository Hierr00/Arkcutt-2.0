# Arkcutt Backend - AI-Powered Budget Copilot

Backend profesional para copiloto de presupuestos empresariales con inteligencia artificial.

## 🚀 Características

### 🤖 Sistema de Agentes IA
- **Budget Assistant Agent**: Agente conversacional que ayuda a crear presupuestos
- **Herramientas (Tools)** integradas:
  - Gestión de presupuestos e items
  - Análisis de archivos CAD (DXF, STL, STEP)
  - Cálculo automático de precios
  - Búsqueda de proveedores externos
  - Exportación a ERPs (Holded, QuickBooks)

### 🏗️ Arquitectura Robusta
- Express.js + TypeScript
- PostgreSQL con Prisma ORM
- AI SDK (OpenAI, Anthropic)
- Autenticación JWT con refresh tokens
- Rate limiting y seguridad
- Logging profesional con Winston

### 📊 Funcionalidades Core
- **Gestión de Presupuestos**
  - Creación, edición, duplicación
  - Items con cantidades y precios
  - Cálculo automático de IVA y totales
  - Estados y fechas de validez

- **Chat IA en Tiempo Real**
  - Streaming de respuesas
  - Historial de conversaciones
  - Contexto de presupuesto
  - Uso de herramientas automático

- **Procesamiento de Archivos CAD**
  - Análisis de archivos DXF, STL, STEP
  - Estimación de tiempos de fabricación
  - Cálculo de materiales necesarios
  - Estimación de costos

- **Integraciones ERP**
  - Holded (facturación y presupuestos)
  - QuickBooks (próximamente)
  - API extensible para otros ERPs

## 📦 Instalación

### Requisitos Previos
- Node.js >= 18
- PostgreSQL >= 14
- npm o yarn

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
cd backend
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Edita `.env` con tus configuraciones:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/arkcutt"

# AI Keys
OPENAI_API_KEY=sk-your-openai-key
# o
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key

# JWT
JWT_SECRET=your-super-secret-key

# Holded (opcional)
HOLDED_API_KEY=your-holded-api-key
```

4. **Configurar la base de datos**
```bash
npm run db:push
# o para usar migraciones
npm run db:migrate
```

5. **Seed inicial (opcional)**
```bash
npm run db:seed
```

6. **Iniciar el servidor**
```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

El servidor estará disponible en `http://localhost:3000`

## 🎯 Uso de la API

### Autenticación

**Registrar usuario**
```bash
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "Usuario"
}
```

**Login**
```bash
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

Respuesta:
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "role": "USER" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 604800
  }
}
```

### Presupuestos

**Crear presupuesto**
```bash
POST /api/budgets
Authorization: Bearer {accessToken}
{
  "name": "Presupuesto Cliente XYZ",
  "clientName": "Cliente XYZ",
  "clientEmail": "cliente@xyz.com",
  "projectDescription": "Corte láser de piezas",
  "items": [
    {
      "description": "Corte láser acero 3mm",
      "quantity": 37.5,
      "unitPrice": 0.80,
      "unit": "min"
    }
  ]
}
```

**Listar presupuestos**
```bash
GET /api/budgets?page=1&limit=20&status=DRAFT
Authorization: Bearer {accessToken}
```

**Obtener presupuesto**
```bash
GET /api/budgets/:id
Authorization: Bearer {accessToken}
```

**Añadir item a presupuesto**
```bash
POST /api/budgets/:id/items
Authorization: Bearer {accessToken}
{
  "description": "Material: Tablero DM 100x80cm",
  "quantity": 1,
  "unitPrice": 9.17,
  "unit": "unidad"
}
```

### Chat IA

**Enviar mensaje (streaming)**
```bash
POST /api/chat
Authorization: Bearer {accessToken}
{
  "message": "Necesito crear un presupuesto para corte láser",
  "budgetId": "optional-budget-id"
}
```

**Enviar mensaje (síncrono)**
```bash
POST /api/chat/sync
Authorization: Bearer {accessToken}
{
  "message": "¿Cuánto costaría imprimir en 3D una pieza de 50g?",
  "budgetId": "optional-budget-id"
}
```

**Obtener sesiones de chat**
```bash
GET /api/chat/sessions
Authorization: Bearer {accessToken}
```

## 🛠️ Herramientas del Agente IA

El agente tiene acceso a las siguientes herramientas:

### Gestión de Presupuestos
- `addBudgetItem`: Añadir partida al presupuesto
- `updateBudget`: Actualizar información del presupuesto
- `getBudget`: Obtener detalles del presupuesto
- `removeBudgetItem`: Eliminar partida
- `calculatePricing`: Calcular precios personalizados

### Análisis de Archivos
- `analyzeCADFile`: Analizar archivos DXF/STL/STEP
- `getFileDetails`: Obtener detalles de archivos

### Proveedores
- `searchProviders`: Buscar proveedores externos
- `getProviderRecommendations`: Obtener recomendaciones IA

### Integraciones ERP
- `exportToHolded`: Exportar presupuesto a Holded
- `syncWithERP`: Sincronizar con ERP

## 🏭 Templates de Servicios

### Corte Láser
- Precio: €0.80/min
- Materiales: Acero, madera, acrílico
- Archivo: .dxf

### Impresión 3D
- Precio: €0.50/g
- Materiales: PLA, ABS, PETG, TPU
- Archivo: .stl

### Fresado CNC
- Precio: €45/h
- Materiales: Aluminio, acero, plásticos
- Archivo: .step

## 🗂️ Estructura del Proyecto

```
backend/
├── src/
│   ├── agents/              # Sistema de agentes IA
│   │   ├── budget-agent.ts  # Agente principal
│   │   └── tools/           # Herramientas disponibles
│   ├── api/                 # Endpoints REST
│   │   ├── auth.routes.ts
│   │   ├── budget.routes.ts
│   │   └── chat.routes.ts
│   ├── auth/                # Autenticación JWT
│   ├── database/            # Prisma client
│   ├── services/            # Lógica de negocio
│   ├── processors/          # Procesamiento de archivos
│   ├── integrations/        # Integraciones externas
│   ├── types/               # TypeScript types
│   ├── utils/               # Utilidades
│   └── server.ts            # Servidor principal
├── prisma/
│   └── schema.prisma        # Schema de base de datos
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Seguridad

- ✅ Autenticación JWT con refresh tokens
- ✅ Hash de contraseñas con bcrypt (12 rounds)
- ✅ Helmet.js para headers de seguridad
- ✅ Rate limiting
- ✅ CORS configurado
- ✅ Validación de inputs con express-validator
- ✅ SQL injection protection (Prisma)

## 📊 Base de Datos

### Modelos Principales

- **User**: Usuarios del sistema
- **Company**: Empresas
- **Budget**: Presupuestos
- **BudgetItem**: Items de presupuestos
- **ChatSession**: Sesiones de chat
- **ChatMessage**: Mensajes de chat
- **Provider**: Proveedores externos
- **Integration**: Integraciones ERP

### Migraciones

```bash
# Crear migración
npm run db:migrate

# Reset database
npx prisma migrate reset

# Prisma Studio (GUI)
npm run db:studio
```

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 🐳 Docker

```bash
# Build image
docker build -t arkcutt-backend .

# Run container
docker run -p 3000:3000 --env-file .env arkcutt-backend

# Docker Compose
docker-compose up -d
```

## 📝 Logs

Los logs se guardan en:
- Console (desarrollo)
- `logs/error.log` (errores en producción)
- `logs/combined.log` (todo en producción)

## 🔄 Integración con Frontend

El frontend Vite + React debe configurar:

```typescript
// Frontend API client
const API_URL = 'http://localhost:3000/api';

// Headers
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

## 🚢 Deployment

### Variables de Entorno en Producción

Asegúrate de configurar:
- `NODE_ENV=production`
- `DATABASE_URL` (PostgreSQL production)
- `JWT_SECRET` (clave segura única)
- `OPENAI_API_KEY` o `ANTHROPIC_API_KEY`
- `CORS_ORIGIN` (dominio del frontend)

### Plataformas Recomendadas
- Railway
- Render
- AWS (EC2 + RDS)
- DigitalOcean
- Heroku

## 📞 Soporte

Para preguntas o problemas:
- Email: soporte@arkcutt.com
- GitHub Issues: https://github.com/arkcutt/backend

## 📄 Licencia

MIT License - Ver LICENSE file

---

**Desarrollado con ❤️ por el equipo Arkcutt**
