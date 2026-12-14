export default function SitePage({
  title,
  photo,
  position = "center",
  children,
}: {
  title: string;
  photo: string;
  position?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-4 md:px-8">
      <section
        className="flex min-h-72 items-end rounded-2xl bg-teal-900 bg-cover p-6 text-white md:p-12"
        style={{
          backgroundImage: `linear-gradient(rgb(4 47 46 / 55%), rgb(4 47 46 / 75%)), url(/faqet/${photo}.jpg)`,
          backgroundPosition: position,
        }}
      >
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
          {title}
        </h1>
      </section>

      <div className="mt-8">{children}</div>

      <footer className="mt-14 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © 2026 Kosovo Handy
      </footer>
    </main>
  );
}
