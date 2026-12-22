export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <section className="max-w-2xl text-center">
        <p className="mb-4 text-sm font-medium tracking-widest text-emerald-400">
          METERLINE
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
          LLM Cost Optimizer
        </h1>

        <p className="mt-6 text-lg leading-8 text-slate-400">
          Understand your API spending and discover opportunities
          to reduce your LLM costs.
        </p>
      </section>
    </main>
  );
}