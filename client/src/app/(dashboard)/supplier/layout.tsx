import type { ReactNode } from "react";
import RoleArea from "@/src/components/layout/RoleArea";

export default function SupplierLayout({ children }: { children: ReactNode }) {
  return <RoleArea role="supplier">{children}</RoleArea>;
}