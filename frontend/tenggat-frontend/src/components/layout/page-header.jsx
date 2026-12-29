/** Di HP menjadi bilah putih di atas halaman, di desktop menyatu dengan latar. */
export function PageHeader({ title, description, children }) {
  return (
    <header className="-mx-4 -mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b bg-card px-4 py-3 lg:m-0 lg:border-0 lg:bg-transparent lg:p-0">
      <div className="min-w-0">
        <h1 className="font-heading text-xl font-semibold lg:text-2xl lg:font-bold">{title}</h1>
        {description && <p className="mt-0.5 text-xs text-muted-foreground tabular-nums lg:mt-1 lg:text-sm">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Panel({ title, action, className = "", children, ...props }) {
  return (
    <section className={`overflow-hidden rounded-md border bg-card ${className}`} {...props}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 lg:px-6">
          <h2 className="font-heading text-xl font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
