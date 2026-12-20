export default function PageHeader({ eyebrow, title, description, actions, back }) {
  return (
    <div className="mb-7">
      {back}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-2 text-[27px] font-semibold leading-tight text-brand-ink sm:text-[32px]">{title}</h1>
          {description && (
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-brand-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}