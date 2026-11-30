"use client";
import { logoutAction } from "@/lib/actions/session";
import { clearUserCache } from "@/components/pwa/clearUserCache";
import { Icon } from "@/components/Icon";

export function LogoutButton({ label }: { label: string }) {
  return (
    <form action={logoutAction} onSubmit={() => clearUserCache()}>
      <button className="inline-flex items-center gap-2 rounded-full border border-navy-100 px-5 py-3 font-bold" data-testid="logout">
        <Icon name="logout" size={18} /> {label}
      </button>
    </form>
  );
}
