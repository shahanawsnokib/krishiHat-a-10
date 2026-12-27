"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileAvatar } from "@/components/profile-avatar";
import { ConfirmAction } from "./confirm-action";
import { TableThumbnail } from "./table-thumbnail";
import { dashboardRequest, useDashboardData } from "@/lib/dashboard-api";
import { DataTable, Empty, PageHeading, Panel, Status, TableCell, field } from "./dashboard-ui";
import type { Crop, DemoUser } from "@/types/demo";

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];
type CropRecord = Crop & { season: string; description?: string };
type UserRecord = DemoUser & { email: string; createdAt: string; isVerified?: boolean };

export function CropManager() {
  const { data, error, loading, reload } = useDashboardData<CropRecord[]>("/api/crops/all");
  const [selected, setSelected] = useState<CropRecord | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      await dashboardRequest(selected ? "/api/crops/" + selected.id : "/api/crops", selected ? "PATCH" : "POST", fields);
      toast.success(selected ? "Crop updated." : "Crop added.");
      setEditing(false);
      reload();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not save crop."); }
    finally { setBusy(false); }
  }
  async function change(crop: CropRecord, removal: boolean) {
    setBusy(true);
    try {
      await dashboardRequest("/api/crops/" + crop.id, removal ? "DELETE" : "PATCH", removal ? undefined : { ...crop, active: !crop.active });
      toast.success(removal ? "Crop deleted." : "Crop status updated.");
      reload();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update crop."); }
    finally { setBusy(false); }
  }
  return <>
    <PageHeading title="Manage crops" action={<Button onClick={() => { setSelected(null); setEditing(true); }}>Add crop</Button>} />
    {editing && <Panel className="mb-5" title={selected ? "Edit crop" : "Add crop"}>
      <form key={selected?.id || "new"} className="grid gap-4" onSubmit={save}>
        <label>Name<Input name="name" required defaultValue={selected?.name} /></label>
        <label>Category<select name="category" className={field} defaultValue={selected?.category}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Season<Input name="season" required defaultValue={selected?.season} /></label>
        <label>Description<Input name="description" defaultValue={selected?.description} /></label>
        <label>Image URL<Input name="image" defaultValue={selected?.image} /></label>
        <div className="flex gap-2"><Button type="submit" disabled={busy}>Save crop</Button><Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button></div>
      </form>
    </Panel>}
    <Panel>
      {loading ? <p role="status">Loading crops…</p> : error ? <p role="alert">{error}</p>
        : data?.length ? <DataTable headings={["Crop", "Category", "Season", "Status", "Actions"]}>
        {data.map(crop => <tr role="row" key={crop.id}>
          <TableCell label="Crop"><div className="flex items-center gap-3"><TableThumbnail image={crop.image} />{crop.name}</div></TableCell><TableCell label="Category">{crop.category}</TableCell><TableCell label="Season">{crop.season}</TableCell>
          <TableCell label="Status"><Status value={crop.active ? "Active" : "Inactive"} /></TableCell>
          <TableCell label="Actions"><div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setSelected(crop); setEditing(true); }}>Edit</Button>
            <Button variant="outline" disabled={busy} onClick={() => void change(crop, false)}>{crop.active ? "Deactivate" : "Activate"}</Button>
            <ConfirmAction label="Delete" message={`Delete ${crop.name}? Crops used by batches can only be deactivated.`} disabled={busy} onConfirm={() => void change(crop, true)} />
          </div></TableCell>
        </tr>)}
      </DataTable> : <Empty message="No crops have been added." />}
    </Panel>
  </>;
}

export function UserManager() {
  const { data, loading, error, reload } = useDashboardData<UserRecord[]>("/api/users");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  async function verify(user: UserRecord) {
    setBusy(true);
    try {
      await dashboardRequest(`/api/users/${user.id}/verify`, "PATCH", { verified: !(user.isVerified || user.verified) });
      toast.success("Operator verification updated.");
      reload();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update verification."); }
    finally { setBusy(false); }
  }
  const users = data?.filter(user => !role || user.role === role || (role === "user" && user.role === "buyer"));
  return <>
    <PageHeading title="Manage users" />
    <Panel><label className="mb-4 block">Role <select className={field} value={role} onChange={e => setRole(e.target.value)}>
      <option value="">All</option><option value="user">Buyer</option><option value="operator">Operator</option><option value="admin">Admin</option>
    </select></label>
    {loading ? <p role="status">Loading accounts…</p> : error ? <p role="alert">{error}</p> : users?.length
      ? <DataTable headings={["Name", "Email", "Role", "District", "Joined", "Verification"]}>
        {users.map(user => <tr role="row" key={user.id}>
          <TableCell label="Name"><div className="flex items-center gap-3"><ProfileAvatar user={user} />{user.name}</div></TableCell><TableCell label="Email">{user.email}</TableCell><TableCell label="Role">{user.role}</TableCell>
          <TableCell label="District">{user.district}</TableCell><TableCell label="Joined">{new Date(user.createdAt).toLocaleDateString("en-BD")}</TableCell>
          <TableCell label="Verification">{user.role === "operator" && <ConfirmAction disabled={busy}
            label={user.isVerified || user.verified ? "Unverify" : "Verify"} message={`Change verification for ${user.name}?`} onConfirm={() => void verify(user)} />}</TableCell>
        </tr>)}
      </DataTable> : <Empty message="No users match this role." />}
    </Panel>
  </>;
}
