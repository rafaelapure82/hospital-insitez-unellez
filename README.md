# Hospital Insitez

Sistema de Gestión Hospitalaria INSITEZ - UNELLEZ VPDR.

## Requisitos

- Node.js >= 20.0.0
- PNPM >= 9.0.0

## Instalación

```bash
pnpm install
```

## Desarrollo

```bash
pnpm dev
```

## Estructura del Proyecto

Este es un monorepo gestionado con Turbo y PNPM:

- `apps/frontend`: Aplicación cliente (Vue.js/Vite).
- `apps/backend`: Servidor API.
- `packages/database`: Esquemas de base de datos y Prisma client.
- `tooling`: Configuraciones compartidas (eslint, typescript, etc.).
