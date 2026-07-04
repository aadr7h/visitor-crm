import "./globals.css";

export const metadata = {
  title: "Visitor CRM",
  description: "Mini Visitor CRM System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Prevents a flash of the wrong theme on load */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('crm_theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var dark = stored ? stored === 'dark' : prefersDark;
                  if (dark) document.documentElement.classList.add('dark');
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
