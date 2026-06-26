/**
 * useSession — a thin, typed surface over AuthContext.
 * Avoids forcing every component to know about the auth context shape.
 */
import { useAuth } from "@/contexts/AuthContext";

export function useSession() {
  const { session, user, loading, signInWithGoogle, signOut } = useAuth();
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "";
  return { session, user, loading, displayName, signInWithGoogle, signOut };
}