"use client";
import { useRouter } from "next/navigation";
import DropdownSelect from "./DropdownSelect";

/** Şablondaki "Show: 8" ve "Sort by" açılır menüleri; seçim URL'ye yazılır. */
export default function ListToolbarSelects({ query, per, sort }) {
  const router = useRouter();
  const go = (key, value) => {
    const p = new URLSearchParams(query);
    if (value) p.set(key, value);
    else p.delete(key);
    p.delete("page");
    router.push(p.toString() ? `/ilan?${p}` : "/ilan");
  };
  return (
    <>
      <DropdownSelect
        addtionalParentClass="list-page"
        value={String(per)}
        onChange={(v) => go("per", v === "12" ? "" : v)}
        options={[
          { value: "8", label: "Göster: 8" },
          { value: "12", label: "Göster: 12" },
          { value: "24", label: "Göster: 24" },
        ]}
      />
      <DropdownSelect
        addtionalParentClass="list-sort"
        value={sort || ""}
        onChange={(v) => go("sort", v)}
        options={[
          { value: "", label: "Sırala: En yeni" },
          { value: "old", label: "En eski" },
          { value: "area_desc", label: "Alan: Büyükten küçüğe" },
          { value: "area_asc", label: "Alan: Küçükten büyüğe" },
        ]}
      />
    </>
  );
}
