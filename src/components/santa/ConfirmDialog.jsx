import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  destructive = false,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-[28px] border-brand-blush">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[19px] font-semibold text-brand-ink">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-[13.5px] leading-relaxed text-brand-muted">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full border-brand-blush text-brand-ink">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={`rounded-full ${
              destructive
                ? "bg-brand-red text-brand-white hover:bg-brand-redDark"
                : "bg-brand-red text-brand-white hover:bg-brand-redDark"
            }`}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}