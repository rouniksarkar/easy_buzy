import type { ReactNode } from "react";
import RoleArea from "@/src/components/layout/RoleArea";

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <RoleArea>{children}</RoleArea>;
}