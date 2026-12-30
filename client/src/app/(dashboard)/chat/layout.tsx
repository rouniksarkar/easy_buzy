import type { ReactNode } from "react";
import RoleArea from "@/src/components/layout/RoleArea";

export default function ChatLayout({ children }: { children: ReactNode }) {
  return <RoleArea>{children}</RoleArea>;
}