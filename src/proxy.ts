const CONTACT_LINK = "https://www.instagram.com/the_moon_candlesshop/";

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Moon Candles | Back soon</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
           background: #EFE3C4; color: #000; font-family: Georgia, serif; text-align: center; padding: 24px; box-sizing: border-box; }
    h1 { font-size: 36px; margin: 0 0 12px; }
    p { line-height: 1.6; margin: 0 0 28px; }
    a { display: inline-block; background: #DE4B33; color: #FFF4E6; text-decoration: none;
        padding: 14px 32px; border-radius: 999px; font-weight: bold; }
  </style>
</head>
<body>
  <main>
    <h1>We’ll be back soon</h1>
    <p>Our website is taking a short break.<br>You can still order by sending us a message.</p>
    <a href="${CONTACT_LINK}">Message us to order</a>
  </main>
</body>
</html>`;

export function proxy() {
    if (process.env.NODE_ENV === "development") return;
  return new Response(html, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "86400",
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};