import type { Metadata } from "next";
import { Compass } from "lucide-react";

import { PacksHub } from "@/components/spaces/packs-hub";
import { PageHeader } from "@/components/ui/page-header";
import { requireOnboardedUser } from "@/lib/auth/session";
import { MASTER_SPACES, PACKS } from "@/lib/catalog/spaces";
import { getAdoptedPackKeys } from "@/lib/data/packs";

export const metadata: Metadata = {
  title: "المساحات والحزم",
};

export default async function SpacesPage() {
  const user = await requireOnboardedUser();
  const adoptedPackKeys = await getAdoptedPackKeys(user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="الحزم الجاهزة"
        title="مساحاتك الست، مفروشة بالكامل"
        description="لا تبدأ من فراغ. اختر حزمة جاهزة — روتين صباحي، فصل دراسي، أو ميزانية شهر — وسنجهّز لك خطواتها وأدواتها بلمسة واحدة."
        actions={
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[11px] text-ink-muted">
            <Compass className="h-4 w-4 text-emerald" strokeWidth={1.8} />
            <span className="font-numeric">{MASTER_SPACES.length}</span> مساحات
            · <span className="font-numeric">{PACKS.length}</span> حزمة
          </span>
        }
      />

      <PacksHub initialAdopted={adoptedPackKeys} />
    </div>
  );
}
