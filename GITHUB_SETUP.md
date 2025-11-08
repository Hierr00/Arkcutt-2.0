# 📦 Subir Backend a GitHub - Guía Paso a Paso

## ⚡ Método Rápido (5 minutos)

### 1. Crear Repositorio en GitHub
1. Ve a https://github.com/new
2. **Repository name**: `arkcutt-backend`
3. **Description**: `Backend profesional con AI SDK para copiloto de presupuestos`
4. **Visibility**: ⚪ Private (recomendado) o 🌐 Public
5. **NO** marcar "Initialize with README"
6. Click **"Create repository"**

### 2. Ejecutar Comandos en Terminal

```bash
# Ve al directorio del backend
cd "C:\Users\hiero\Desktop\ARKCUTT 2.0\backend"

# Inicializar Git
git init

# Configurar usuario (si no lo has hecho)
git config user.name "Tu Nombre"
git config user.email "tu-email@ejemplo.com"

# Añadir todos los archivos
git add .

# Commit inicial
git commit -m "feat: Backend completo con AI SDK, Prisma y autenticación JWT"

# Cambiar rama a main
git branch -M main

# Conectar con GitHub (REEMPLAZA con tu URL)
git remote add origin https://github.com/TU_USUARIO/arkcutt-backend.git

# Subir código
git push -u origin main
```

### 3. Verificar
1. Recarga la página de GitHub
2. Deberías ver todos los archivos subidos
3. ✅ Backend en GitHub listo

---

## 🎯 Siguiente Paso: Deploy en Vercel

Una vez el código esté en GitHub:

1. Ve a https://vercel.com/dashboard
2. Click **"Add New"** → **"Project"**
3. Busca **"arkcutt-backend"**
4. Click **"Import"**
5. Sigue las instrucciones de `VERCEL_DEPLOY.md`

---

## 🔧 Comandos Útiles de Git

### Ver estado
```bash
git status
```

### Hacer cambios posteriores
```bash
# Después de editar archivos
git add .
git commit -m "fix: descripción del cambio"
git push
```

### Ver historial
```bash
git log --oneline
```

### Crear nueva rama
```bash
git checkout -b nombre-rama
```

---

## 🆘 Troubleshooting

### Error: "Authentication failed"
```bash
# Opción 1: Usar token personal de GitHub
# 1. Ve a GitHub → Settings → Developer settings → Personal access tokens
# 2. Generate new token (classic)
# 3. Selecciona scopes: repo (todos)
# 4. Úsalo como password al hacer git push

# Opción 2: Usar GitHub CLI
gh auth login
```

### Error: "Remote already exists"
```bash
# Eliminar remote anterior
git remote remove origin

# Añadir nuevo
git remote add origin https://github.com/TU_USUARIO/arkcutt-backend.git
```

### Error: ".env being tracked"
```bash
# Eliminar .env del tracking
git rm --cached .env

# Asegurar que está en .gitignore
echo ".env" >> .gitignore

# Commit
git add .gitignore
git commit -m "chore: remove .env from tracking"
git push
```

---

## ✅ Checklist

- [ ] Repositorio creado en GitHub
- [ ] Git inicializado localmente
- [ ] Código subido a GitHub
- [ ] .env NO está en GitHub (verificar)
- [ ] README visible en GitHub
- [ ] Listo para deploy en Vercel

---

**Siguiente**: Lee `VERCEL_DEPLOY.md` para deployar en Vercel 🚀
