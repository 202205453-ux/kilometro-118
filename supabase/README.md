# Supabase · Kilómetro 118

## Esquema

Aplica primero `migrations/20261204101705_initial_news_schema.sql`. Crea las tablas de categorías, perfiles editoriales, autores, ediciones, noticias, páginas de edición y medios. Todas tienen RLS y permisos explícitos para el Data API.

## Importación de Kilómetro 118

Después de aplicar el esquema, ejecuta `imports/kilometro118.sql` en el SQL Editor del proyecto Supabase. El script se puede repetir: usa slugs estables para actualizar los registros de esta edición y no elimina otros artículos.

Incluye:

- 1 edición: **Kilómetro 118**, número 118, Arque, diciembre de 2026, 16 páginas.
- 17 artículos de las páginas 2 a 16. Las páginas 7 y 14 aportan dos notas cada una.
- 12 categorías y el crédito colectivo de la edición.
- 35 registros de imágenes con alt y pies de foto.

La primera importación crea la edición y los artículos publicados. Una nueva ejecución actualiza los textos y pies de foto de la edición, incluidos los que se hayan editado en el panel, y conserva el estado de publicación de los registros existentes. Las imágenes se sirven desde `public/images/kilometro118/`. Algunas notas comparten una fotografía de contexto.

## Roles y seguridad

Las visitas anónimas solo leen contenido publicado y categorías/autores activos. Las modificaciones requieren un perfil editorial `admin` o `editor`. Ese rol se asigna desde el panel SQL o una función de servidor confiable; cada usuario solo puede leer su propio perfil y no puede cambiar su rol.

Las claves `service_role` y `secret` nunca deben ir en `NEXT_PUBLIC_*` ni en el navegador. El sitio público usa la publishable key y las políticas de RLS.

## Conexión local

1. Aplica el esquema inicial si aún falta e importa la edición. Ejecuta después `migrations/20261204120000_editorial_covers.sql` y `migrations/20261204140000_reader_accounts_and_announcements.sql`.
2. Crea la cuenta del cliente en **Authentication → Users** con un correo confirmado y contraseña. Copia su UUID y sustituye el valor de ejemplo en el SQL de abajo. Las cuentas creadas desde `/cuenta` son lectores y no reciben ese perfil.
3. Copia `.env.example` como `.env.local` y define `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Reinicia Next.js. El cliente puede entrar en `/admin` con su cuenta.

```sql
insert into public.editorial_profiles (user_id, display_name, role)
values ('00000000-0000-0000-0000-000000000000', 'Redacción Kilómetro 118', 'admin');
```

Las portadas nuevas se sirven desde el depósito público `portadas-km118` y admiten JPG, PNG y WebP de hasta 5 MB.

## Registro de lectores

Con el proveedor de correo y el registro habilitados, activa **Confirm email** en el proyecto y usa la variable de código en la plantilla **Confirm sign up** de Supabase Auth.

```html
<h2>Confirma tu cuenta en Kilómetro 118</h2>
<p>Ingresa este código en la pantalla de registro:</p>
<p><strong>{{ .Token }}</strong></p>
```

La pantalla verifica el código de seis dígitos con Supabase Auth. Configura el envío de correo del proyecto antes de probar el registro en el sitio público. El [servicio SMTP de Supabase](https://supabase.com/docs/guides/auth/auth-smtp) explica los requisitos de envío.

Las guardadas de invitados permanecen en su navegador. Las guardadas durante una sesión de lector se sincronizan con esa cuenta. La política de la tabla solo permite que cada cuenta consulte y modifique sus propias guardadas.

## Anuncios

En **Panel editorial → Anuncios**, crea el título y el mensaje, selecciona la portada o el detalle de noticia y marca **Mostrar el anuncio en el sitio**. La imagen y el enlace son opcionales. Para retirar un anuncio, edítalo y desactiva esa casilla.
