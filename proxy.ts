import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { LOOK_COOKIE, LOOK_HEADER, MODE_COOKIE, MODE_HEADER, parseLook, parseMode, usesSavedLook } from "@/lib/look";

const PROTECTED = ["/app", "/onboarding"];

/** Refreshes the Supabase session cookie and sends logged-out visitors to /login?next=... */
export async function proxy(request: NextRequest) {
  // Tell the root layout which look to render (Filmi on public pages, the saved look inside the app).
  const saved = usesSavedLook(request.nextUrl.pathname);
  const look = saved ? parseLook(request.cookies.get(LOOK_COOKIE)?.value) : "filmi";
  const mode = saved ? parseMode(request.cookies.get(MODE_COOKIE)?.value) : "dark";
  // Built fresh each time so refreshed session cookies (set below) are passed on too.
  const next = () => {
    const headers = new Headers(request.headers);
    headers.set(LOOK_HEADER, look);
    headers.set(MODE_HEADER, mode);
    return NextResponse.next({ request: { headers } });
  };
  let response = next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = next();
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
