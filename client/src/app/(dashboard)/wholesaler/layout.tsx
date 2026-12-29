import type { ReactNode } from "react";
import RoleArea from "@/src/components/layout/RoleArea";

export default function WholesalerLayout({ children }: { children: ReactNode }) {
  return <RoleArea role="wholesaler">{children}</RoleArea>;
}