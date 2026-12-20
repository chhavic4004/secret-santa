import { Image } from "@/components/ui/image";

export default function EmptyState({ title, body, action, image, alt = "" }) {
  return (
    <div className="surface flex flex-col items-center px-6 py-12 text-center">
      {image && (
        <Image src={image} alt={alt} fittingType="fit" className="mb-5 h-32 w-32" />
      )}
      <h3 className="text-[18px] font-semibold text-brand-ink">{title}</h3>
      {body && <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-brand-muted">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}