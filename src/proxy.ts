import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  if (url && key) {
    const supabase = createServerClient<Database>(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookies, headers) {
          const cookieResponse = new NextResponse();
          for (const { name, value, options } of cookies) {
            if (options.maxAge === 0) request.cookies.delete(name);
            else request.cookies.set(name, value);
            cookieResponse.cookies.set(name, value, options);
          }
          response = NextResponse.next({ request: { headers: request.headers } });
          // La acción recibe las cookies actualizadas como parte de la petición.
          // El navegador las recibe sin provocar otra navegación del panel.
          for (const cookie of cookieResponse.headers.getSetCookie()) response.headers.append("Set-Cookie", cookie);
          Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    });
    // El proxy solo renueva las cookies. Cada ruta protegida verifica al usuario.
    await supabase.auth.getSession();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/cuenta/:path*"] };
