# Kilómetro 118

Periódico web universitario construido con Next.js App Router, React, TypeScript, Tailwind CSS y Supabase. La primera edición cargada es **Kilómetro 118 · Arque · diciembre de 2026**.

## Iniciar el proyecto

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Sin un archivo `.env.local` configurado, la portada, el índice, la lectura y la búsqueda funcionan con la edición incluida en el proyecto. El modo de lectura y las noticias guardadas se conservan en el navegador.

## Contenido de Kilómetro 118

- `src/data/kilometro118.json`: 17 artículos de las páginas 2 a 16, con lectura por columnas, categorías, créditos editoriales y pies de foto.
- `public/images/kilometro118/`: 35 fotografías extraídas y optimizadas para la web.
- `scripts/build-kilometro118-import.py`: vuelve a generar los datos y las fotografías desde el PDF entregado.
- `supabase/imports/kilometro118.sql`: carga idempotente de la edición, sus artículos, autoría colectiva y fotografías.

El SQL guarda el contenido completo en bloques JSON y marca la edición y sus artículos como publicados para que aparezcan en el sitio.

## Supabase

Sigue la [configuración de Supabase](supabase/README.md) para importar la edición, preparar la cuenta editorial y habilitar la carga de portadas. Las fotos del PDF se incluyen como archivos del sitio. Las nuevas portadas se guardan en Storage.

## Estructura

```text
src/app/                  Portada, categorías, noticias y panel editorial
src/components/           Componentes reutilizables
src/data/                 Edición Kilómetro 118 extraída del PDF
src/lib/                  Consultas de noticias y clientes Supabase
src/types/                Tipos de noticias y base de datos
supabase/migrations/      Esquema inicial y seguridad RLS
supabase/imports/         Carga de la edición en la base
public/images/            Fotografías extraídas para las noticias
```

La lectura es abierta. En `/cuenta` un lector puede registrarse e iniciar sesión para guardar noticias entre dispositivos. El acceso del cliente está en `/admin`. Allí puede publicar noticias y gestionar los anuncios de portada o de lectura.

## Publicar en Vercel

1. Sube **esta carpeta raíz** a GitHub. Ya contiene `README.md` y `.gitignore`; crea el repositorio remoto sin archivos iniciales. `.env.local`, `node_modules`, `.next` y los archivos temporales están excluidos de Git.
2. En la cuenta de Vercel que administrará el periódico, importa el repositorio de GitHub. Selecciona **Next.js** y deja el directorio raíz en `./`; Vercel detectará el comando de compilación desde `package.json`.
3. Antes de desplegar, añade en **Project Settings → Environment Variables** las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` con los valores del proyecto Supabase correspondiente. Aplícalas a Production y, si se usarán vistas previas, también a Preview. No subas `.env.local` ni una clave `service_role`/secret a GitHub o a variables `NEXT_PUBLIC_`.
4. Confirma que las migraciones y la importación descritas en [supabase/README.md](supabase/README.md) están aplicadas en ese proyecto, y comprueba portada, noticias, registro de lectores y panel editorial en la URL publicada.
