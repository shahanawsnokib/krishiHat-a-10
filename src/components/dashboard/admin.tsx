"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PageHeading,
  Panel,
  DataTable,
  Status,
  Empty,
  cell,
  field,
} from "@/components/dashboard/dashboard-ui";
import { authClient } from "@/lib/auth-client";
import { useDemo, updateDemo, demoId } from "@/lib/demo-store";
import { categories } from "@/lib/harvest-data";
import type { CropCategory } from "@/types/harvest";
import type { Crop, DemoUser } from "@/types/demo";
import { districts } from "@/lib/demo-data";

// Crops are master data: the operator's batch form uses this crop list.
// The editing ID decides whether submitting the form creates or updates a crop.
export function CropManager() {
  const { state } = useDemo();
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CropCategory>("Fruit");
  const [season, setSeason] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  function clear() {
    setEditing(null);
    setName("");
    setCategory("Fruit");
    setSeason("");
  }
  function edit(crop: Crop) {
    setEditing(crop.id);
    setName(crop.name);
    setCategory(crop.category);
    setSeason(crop.season);
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !season.trim()) return;
    if (
      state.crops.some(
        (item) =>
          item.name.toLowerCase() === name.trim().toLowerCase() &&
          item.id !== editing,
      )
    ) {
      setMessage("A crop with this name already exists.");
      return;
    }
    updateDemo((current) => ({
      ...current,
      crops: editing
        ? current.crops.map((item) =>
            item.id === editing
              ? { ...item, name: name.trim(), category, season: season.trim() }
              : item,
          )
        : [
            ...current.crops,
            {
              id: demoId("crop"),
              name: name.trim(),
              category,
              season: season.trim(),
              active: true,
              image: "",
            },
          ],
    }));
    setMessage(editing ? "Demo crop updated." : "Demo crop created.");
    clear();
  }
  function remove(crop: Crop) {
    // Keep referenced crops available for historical batch records. The admin can
    // deactivate such crops instead, hiding them from the new-batch form.
    if (state.batches.some((batch) => batch.cropId === crop.id)) {
      setMessage(
        "This crop is referenced by a harvest. Deactivate it instead.",
      );
      return;
    }
    if (window.confirm("Delete this crop from the browser-local demo?")) {
      updateDemo((current) => ({
        ...current,
        crops: current.crops.filter((item) => item.id !== crop.id),
      }));
      setMessage("Demo crop deleted.");
    }
  }
  const crops = state.crops.filter((item) =>
    [item.name, item.category]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Manage crops"
        description="Maintain the master crop list used by operator batch forms."
      />
      <Panel title={editing ? "Edit crop" : "Add a crop"}>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-2 text-sm font-medium">
            Crop name
            <Input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Lychee"
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Category
            <select
              className={field}
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CropCategory)
              }
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            Season
            <Input
              required
              value={season}
              onChange={(event) => setSeason(event.target.value)}
              placeholder="e.g. Summer"
            />
          </label>
          <div className="flex gap-3 sm:col-span-3">
            <Button type="submit">{editing ? "Save crop" : "Add crop"}</Button>
            {editing && (
              <Button type="button" variant="outline" onClick={clear}>
                Cancel
              </Button>
            )}
          </div>
        </form>
        {message && (
          <p role="status" className="mt-4 rounded-xl bg-muted p-3 text-sm">
            {message}
          </p>
        )}
      </Panel>
      <Panel title="Crop list" className="mt-6">
        <Input
          aria-label="Search crops"
          placeholder="Search crops"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mb-5 max-w-xs"
        />
        {crops.length ? (
          <DataTable
            headings={["Crop", "Category", "Season", "Status", "Actions"]}
          >
            {crops.map((crop) => (
              <tr key={crop.id}>
                <td className={cell + " font-semibold"}>{crop.name}</td>
                <td className={cell}>{crop.category}</td>
                <td className={cell}>{crop.season}</td>
                <td className={cell}>
                  <Status value={crop.active ? "Active" : "Inactive"} />
                </td>
                <td className={cell}>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => edit(crop)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateDemo((current) => ({
                          ...current,
                          crops: current.crops.map((item) =>
                            item.id === crop.id
                              ? { ...item, active: !item.active }
                              : item,
                          ),
                        }))
                      }
                    >
                      {crop.active ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove(crop)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty />
        )}
      </Panel>
    </>
  );
}

// Admins can filter sample accounts and toggle operator verification.
// A real backend must check administrator permissions before allowing changes.
export function UserManager() {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const users = state.users.filter(
    (user) =>
      (!role || role === user.role) &&
      [user.name, user.group ?? "", user.district]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function verify(user: DemoUser) {
    if (
      user.verified &&
      !window.confirm("Revoke this demo farmer group's verification?")
    )
      return;
    updateDemo((current) => ({
      ...current,
      users: current.users.map((item) =>
        item.id === user.id ? { ...item, verified: !item.verified } : item,
      ),
    }));
    setMessage(
      user.verified ? "Demo verification revoked." : "Demo operator verified.",
    );
  }
  return (
    <>
      <PageHeading
        title="Manage users"
        description="Review demo farmer groups and control operator verification."
      />
      <Panel>
        <div className="mb-4 flex flex-wrap gap-3">
          <Input
            aria-label="Search users"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users or groups"
            className="max-w-xs"
          />
          <select
            aria-label="Filter role"
            className={field + " max-w-48"}
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">All roles</option>
            <option value="buyer">Buyer</option>
            <option value="operator">Operator</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {message && (
          <p role="status" className="mb-4 rounded-xl bg-muted p-3 text-sm">
            {message}
          </p>
        )}
        {users.length ? (
          <DataTable
            headings={[
              "User",
              "Role",
              "District",
              "Farmer group",
              "Verification",
              "Action",
            ]}
          >
            {users.map((user) => (
              <tr key={user.id}>
                <td className={cell + " font-semibold"}>{user.name}</td>
                <td className={cell + " capitalize"}>{user.role}</td>
                <td className={cell}>{user.district}</td>
                <td className={cell}>{user.group ?? "—"}</td>
                <td className={cell}>
                  {user.role === "operator" ? (
                    <Status
                      value={
                        user.verified ? "Verified" : "Pending verification"
                      }
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td className={cell}>
                  {user.role === "operator" && (
                    <Button
                      size="sm"
                      variant={user.verified ? "outline" : "default"}
                      onClick={() => verify(user)}
                    >
                      {user.verified ? "Revoke" : "Verify operator"}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty />
        )}
      </Panel>
    </>
  );
}

export function ProfileView({ user }: { user: DemoUser }) {
  const [name, setName] = useState(user.name);
  const [district, setDistrict] = useState(user.district);
  const [message, setMessage] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      const { error } = await authClient.updateUser({ name: name.trim(), district });
      setMessage(error ? "Could not save your profile. Try again." : "Profile saved.");
    } catch {
      setMessage("Could not save your profile. Try again.");
    }
  }
  return (
    <>
      <PageHeading
        title="My profile"
        description="Update your account details."
      />
      <Panel className="max-w-2xl">
        <form className="space-y-5" onSubmit={save}>
          <label className="block space-y-2 text-sm font-medium">
            Name
            <Input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium">
            District
            <select
              className={field}
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
            >
              {districts.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div className="text-sm">
            <p className="font-medium">Role</p>
            <p className="mt-1 capitalize text-muted-foreground">{user.role}</p>
          </div>
          {user.role === "operator" && (
            <div className="text-sm">
              <p className="font-medium">{user.group}</p>
              <div className="mt-2">
                <Status
                  value={user.verified ? "Verified" : "Pending verification"}
                />
              </div>
            </div>
          )}
          <Button type="submit">Save profile</Button>
          {message && (
            <p role="status" className="rounded-xl bg-muted p-3 text-sm">
              {message}
            </p>
          )}
        </form>
      </Panel>
    </>
  );
}
