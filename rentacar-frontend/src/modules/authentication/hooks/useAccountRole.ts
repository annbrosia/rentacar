import { useMe } from "./useMe";

export type AccountRole = "CLIENT" | "VENDOR" | "ADMIN";

export function useAccountRole() {
  const { data, isLoading, error } = useMe();

  const hasRole = (role: AccountRole) => data?.roles.includes(role) ?? false;

  const isClient =
    data?.roles.includes("CLIENT") && !data?.roles.includes("VENDOR");
  const isVendor =
    data?.roles.includes("VENDOR") && !data?.roles.includes("CLIENT");

  return {
    account: data,
    isLoading,
    error,
    hasRole,
    isClient,
    isVendor,
    roles: data?.roles ?? [],
  };
}
