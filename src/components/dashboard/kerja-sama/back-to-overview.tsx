import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

export function BackToOverview() {
  return (
    <Link
      href="/dashboard/kerja-sama"
      className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3" /> Kerja Sama
    </Link>
  );
}