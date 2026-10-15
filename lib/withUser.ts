import "server-only";
import { fail, json } from "./api";
import { currentUserId } from "./userAuth";
import { mutateDb, publicUser, type User } from "./users";

/** Runs `fn` against the signed-in user inside a DB transaction. `fn` may return an error string. */
export async function withUser(fn: (u: User) => string | void | Promise<string | void>) {
  const id = await currentUserId();
  if (!id) return fail("Please log in first.", 401);
  const out = await mutateDb(async (db) => {
    const u = db.users.find((x) => x.id === id);
    if (!u || u.disabled) return { ok: false as const, error: "Please log in first.", status: 401 };
    const err = await fn(u);
    return err ? { ok: false as const, error: err, status: 400 } : { ok: true as const, user: publicUser(u) };
  });
  return out.ok ? json({ ok: true, user: out.user }) : fail(out.error, out.status);
}
