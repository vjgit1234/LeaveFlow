import { chooseStandInUser } from "@/application/stand-in-user-actions";
import { STAND_IN_USERS } from "@/application/stand-in-users";

export function StandInUserMenu({
  currentUserId,
}: {
  currentUserId: string | null;
}) {
  return (
    <form
      action={chooseStandInUser}
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor="stand-in-user">Acting as</label>
      <select
        // Start again with the right choice after switching.
        key={currentUserId}
        id="stand-in-user"
        name="userId"
        required
        defaultValue={currentUserId ?? ""}
        className="rounded border border-zinc-400 bg-background px-2 py-1"
      >
        <option value="" disabled>
          Choose a person
        </option>
        {STAND_IN_USERS.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.role === "MANAGER" ? "manager" : "employee"})
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="rounded border border-zinc-400 px-3 py-1"
      >
        Switch
      </button>
    </form>
  );
}
