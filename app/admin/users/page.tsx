import type { Metadata } from "next";
import UserList from "@/components/admin/UserList";

export const metadata: Metadata = {
  title: "Users | FOVE Road Sense",
};

export default function UsersPage() {
  return <UserList />;
}
