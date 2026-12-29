import type { ReactNode } from "react";
import RoleArea from "@/src/components/layout/RoleArea";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RoleArea role="admin">{children}</RoleArea>;
}