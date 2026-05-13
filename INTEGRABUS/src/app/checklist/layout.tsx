// This layout ensures that the public checklist pages do not have the admin sidebar.
export default function ChecklistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900">
      <main className="flex-grow flex flex-col">{children}</main>
      <footer className="w-full py-4 text-center text-xs text-muted-foreground/80 font-sans bg-gray-100 dark:bg-gray-900">
          INTEGRABUS | UN SISTEMA CREADO PARA MINABUS TODOS LOS DERECHOS
          RESERVADOS 2025@
      </footer>
    </div>
  );
}
