export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full py-6">{children}</div>
      </div>
    </main>
  );
}
