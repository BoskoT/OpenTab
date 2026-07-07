import { useMemo, useState } from "react";
import type {
  ActionResult,
  RoleMutationValues,
  StaffFormValues,
  StaffMember,
  StaffRole,
  StaffRoleFilter,
  StaffStatusFilter,
} from "../../../../entities/staff/staff.types";
import {
  staffMembers as initialStaffMembers,
  staffRoleIcons as initialStaffRoleIcons,
  staffRoles,
} from "../mock/staff.mock";

function createId(prefix: string) {
  const value =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${prefix}-${value}`;
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function useStaff() {
  const [staff, setStaff] = useState<StaffMember[]>(initialStaffMembers);
  const [roles, setRoles] = useState<StaffRole[]>(staffRoles);
  const [roleIcons, setRoleIcons] = useState<Record<string, string>>(initialStaffRoleIcons);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<StaffRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StaffStatusFilter>("all");

  const filteredStaff = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return staff
      .filter((worker) => {
        const matchesSearch =
          normalizedSearch.length === 0 ||
          worker.fullName.toLowerCase().includes(normalizedSearch) ||
          worker.username.toLowerCase().includes(normalizedSearch);

        const matchesRole = roleFilter === "all" || worker.role === roleFilter;
        const matchesStatus = statusFilter === "all" || worker.status === statusFilter;

        return matchesSearch && matchesRole && matchesStatus;
      })
      .sort((firstWorker, secondWorker) => {
        if (firstWorker.status !== secondWorker.status) {
          return firstWorker.status === "active" ? -1 : 1;
        }

        return firstWorker.fullName.localeCompare(secondWorker.fullName, "sr-Latn", {
          sensitivity: "base",
        });
      });
  }, [staff, search, roleFilter, statusFilter]);

  const counters = useMemo(() => {
    const active = staff.filter((worker) => worker.status === "active").length;

    return {
      all: staff.length,
      active,
      inactive: staff.length - active,
    };
  }, [staff]);

  const usernameExists = (username: string, ignoredWorkerId?: string) =>
    staff.some(
      (worker) =>
        worker.id !== ignoredWorkerId &&
        worker.username.toLowerCase() === username.trim().toLowerCase(),
    );

  const roleExists = (roleName: string, ignoredRoleName?: string) => {
    const normalizedRoleName = roleName.trim().toLowerCase();
    const normalizedIgnoredRoleName = ignoredRoleName?.trim().toLowerCase();

    return roles.some(
      (role) =>
        role.trim().toLowerCase() === normalizedRoleName &&
        role.trim().toLowerCase() !== normalizedIgnoredRoleName,
    );
  };

  const createWorker = (values: StaffFormValues): ActionResult => {
    const fullName = normalizeText(values.fullName);
    const username = normalizeText(values.username);
    const password = values.password.trim();

    if (!fullName) {
      return { ok: false, message: "Ime i prezime su obavezni." };
    }

    if (!username) {
      return { ok: false, message: "Korisničko ime je obavezno." };
    }

    if (!password) {
      return { ok: false, message: "Lozinka je obavezna za novog radnika." };
    }

    if (usernameExists(username)) {
      return { ok: false, message: "Ovo korisničko ime je već zauzeto." };
    }

    const now = new Date().toISOString();

    setStaff((currentStaff) => [
      {
        id: createId("worker"),
        fullName,
        username,
        password,
        role: values.role,
        status: "active",
        gender: values.gender,
        avatarUrl: values.avatarUrl.trim(),
        createdAt: now,
        updatedAt: now,
      },
      ...currentStaff,
    ]);

    return { ok: true };
  };

  const updateWorker = (workerId: string, values: StaffFormValues): ActionResult => {
    const fullName = normalizeText(values.fullName);
    const username = normalizeText(values.username);
    const password = values.password.trim();

    if (!fullName) {
      return { ok: false, message: "Ime i prezime su obavezni." };
    }

    if (!username) {
      return { ok: false, message: "Korisničko ime je obavezno." };
    }

    if (usernameExists(username, workerId)) {
      return { ok: false, message: "Ovo korisničko ime je već zauzeto." };
    }

    const updatedAt = new Date().toISOString();

    setStaff((currentStaff) =>
      currentStaff.map((worker) =>
        worker.id === workerId
          ? {
              ...worker,
              fullName,
              username,
              password: password.length > 0 ? password : worker.password,
              role: values.role,
              gender: values.gender,
              avatarUrl: values.avatarUrl.trim(),
              updatedAt,
            }
          : worker,
      ),
    );

    return { ok: true };
  };

  const activateWorker = (workerId: string) => {
    setStaff((currentStaff) =>
      currentStaff.map((worker) =>
        worker.id === workerId
          ? {
              ...worker,
              status: "active",
              updatedAt: new Date().toISOString(),
            }
          : worker,
      ),
    );
  };

  const deactivateWorker = (workerId: string) => {
    setStaff((currentStaff) =>
      currentStaff.map((worker) =>
        worker.id === workerId
          ? {
              ...worker,
              status: "inactive",
              updatedAt: new Date().toISOString(),
            }
          : worker,
      ),
    );
  };

  const deleteWorker = (workerId: string) => {
    setStaff((currentStaff) => currentStaff.filter((worker) => worker.id !== workerId));
  };

  const createRole = (values: RoleMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);
    const normalizedIcon = values.icon.trim() || "◎";

    if (!normalizedName) {
      return { ok: false, message: "Naziv uloge je obavezan." };
    }

    if (roleExists(normalizedName)) {
      return { ok: false, message: "Uloga sa ovim nazivom već postoji." };
    }

    const updatedAt = new Date().toISOString();

    setRoles((currentRoles) => [...currentRoles, normalizedName]);

    setRoleIcons((currentIcons) => ({
      ...currentIcons,
      [normalizedName]: normalizedIcon,
    }));

    setStaff((currentStaff) =>
      currentStaff.map((worker) =>
        values.workerIds.includes(worker.id)
          ? {
              ...worker,
              role: normalizedName,
              updatedAt,
            }
          : worker,
      ),
    );

    return { ok: true };
  };

  const updateRole = (oldRoleName: string, values: RoleMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);
    const normalizedIcon = values.icon.trim() || roleIcons[oldRoleName] || "◎";

    if (!normalizedName) {
      return { ok: false, message: "Naziv uloge je obavezan." };
    }

    if (!roles.includes(oldRoleName)) {
      return { ok: false, message: "Uloga nije pronađena." };
    }

    if (roleExists(normalizedName, oldRoleName)) {
      return { ok: false, message: "Uloga sa ovim nazivom već postoji." };
    }

    const fallbackRole = roles.find((role) => role !== oldRoleName) ?? normalizedName;
    const updatedAt = new Date().toISOString();

    setRoles((currentRoles) =>
      currentRoles.map((role) => (role === oldRoleName ? normalizedName : role)),
    );

    setRoleIcons((currentIcons) => {
      const nextIcons = { ...currentIcons };
      delete nextIcons[oldRoleName];
      nextIcons[normalizedName] = normalizedIcon;
      return nextIcons;
    });

    setStaff((currentStaff) =>
      currentStaff.map((worker) => {
        if (values.workerIds.includes(worker.id)) {
          return {
            ...worker,
            role: normalizedName,
            updatedAt,
          };
        }

        if (worker.role === oldRoleName && !values.workerIds.includes(worker.id)) {
          return {
            ...worker,
            role: fallbackRole,
            updatedAt,
          };
        }

        return worker;
      }),
    );

    if (roleFilter === oldRoleName) {
      setRoleFilter(normalizedName);
    }

    return { ok: true };
  };

  const deleteRole = (roleName: string): ActionResult => {
    if (!roles.includes(roleName)) {
      return { ok: false, message: "Uloga nije pronađena." };
    }

    const fallbackRole = roles.find((role) => role !== roleName);

    if (!fallbackRole) {
      return { ok: false, message: "Ne možete obrisati jedinu ulogu." };
    }

    const updatedAt = new Date().toISOString();

    setRoles((currentRoles) => currentRoles.filter((role) => role !== roleName));

    setRoleIcons((currentIcons) => {
      const nextIcons = { ...currentIcons };
      delete nextIcons[roleName];
      return nextIcons;
    });

    setStaff((currentStaff) =>
      currentStaff.map((worker) =>
        worker.role === roleName
          ? {
              ...worker,
              role: fallbackRole,
              updatedAt,
            }
          : worker,
      ),
    );

    if (roleFilter === roleName) {
      setRoleFilter("all");
    }

    return { ok: true };
  };

  return {
    staff,
    filteredStaff,
    roles,
    roleIcons,
    counters,
    search,
    roleFilter,
    statusFilter,
    setSearch,
    setRoleFilter,
    setStatusFilter,
    createWorker,
    updateWorker,
    activateWorker,
    deactivateWorker,
    deleteWorker,
    createRole,
    updateRole,
    deleteRole,
  };
}