# Archivos a modificar
src/
├── features/
│   └── auth/
│       ├── db.ts
│       ├── password.ts
│       ├── session.ts
│       ├── auth.ts
│       ├── permissions.ts
│       ├── middleware.ts
│       └── types.ts
│
├── pages/
│   ├── auth/
│   │   ├── login.astro
│   │   ├── registro.astro
│   │   ├── recuperar-password.astro
│   │
│   ├── cuenta/
│   │   └── index.astro
│   │
│   ├── admin/
│   │   ├── index.astro
│   │   ├── usuarios.astro
│   │   ├── productos.astro
│   │   └── pedidos.astro
│   │
│   └── api/
│       └── auth/
│           ├── login.ts
│           ├── register.ts
│           ├── logout.ts
│           └── me.ts
│
└── middleware.ts

---------------------------

| Archivo |	Responsabilidad |
|--------|------------------|
| db.ts | Consultas a D1 |
| password.ts | Hash y verificación de contraseñas |
| session.ts | Crear, validar y destruir sesiones |
| auth.ts | Registro e inicio de sesión |
| permissions.ts | Comprobar roles y permisos |
| middleware.ts | Identificar al usuario en cada petición |
| types.ts | Tipos TypeScript |