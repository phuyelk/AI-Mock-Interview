import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/utils/brand";

interface BrandLogoProps {
  withText?: boolean;
  className?: string;
}

export function BrandLogo({ withText = true, className }: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <div className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-sm ring-1 ring-blue-300/60">
        <Image src="/nexahire-mark.svg" alt={`${BRAND.name} logo`} width={20} height={20} />
      </div>
      {withText && (
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-wide text-slate-900">{BRAND.name}</p>
          <p className="text-[11px] text-slate-500">{BRAND.tagline}</p>
        </div>
      )}
    </div>
  );
}
