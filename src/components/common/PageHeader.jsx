
/** Page title strip used at the top of every page. */
export default function PageHeader({ title, subtitle, actions, tagline }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-[21px] font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 max-w-3xl text-[12.5px] text-mut">{subtitle}</p>}
        {tagline && <p className="mt-1 text-[11.5px] font-medium italic text-sapblue-dark">{tagline}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
