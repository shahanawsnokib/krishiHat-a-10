"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/demo-data";
import type { DemoUser } from "@/types/demo";
import { PageHeading, Panel, Status, field } from "./dashboard-ui";

export function ProfileView({ user }: { user: DemoUser }) {
  const [name, setName] = useState(user.name);
  const [district, setDistrict] = useState(user.district);
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState(user.address || "");
  const [farmName, setFarmName] = useState(user.group || "");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      const { error } = await authClient.updateUser({ name: name.trim(), district, phone: phone.trim(), address: address.trim(), ...(user.role === "operator" ? { farmName: farmName.trim() } : {}) });
      if (error) toast.error(error.message || "Could not save your profile.");
      else toast.success("Profile saved.");
    } catch {
      toast.error("Could not save your profile. Try again.");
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
          <label className="block space-y-2 text-sm font-medium">Phone<Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>
          <label className="block space-y-2 text-sm font-medium">Address<Input value={address} onChange={e => setAddress(e.target.value)} /></label>
          {user.email && <label className="block space-y-2 text-sm font-medium">Email<Input value={user.email} readOnly /></label>}
          {user.role === "operator" && <label className="block space-y-2 text-sm font-medium">Farm name<Input value={farmName} onChange={e => setFarmName(e.target.value)} /></label>}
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
        </form>
      </Panel>
    </>
  );
}
