import { useMemo, useRef, useState } from "react";
import type {
  SectorMutationValues,
  TableFormValues,
  VenueFloorType,
  VenueMapSnapshot,
  VenueSector,
  VenueTable,
} from "../../../../entities/venue-map/venueMap.types";
import type { ActionResult } from "../../../../shared/types/action.types";
import {
  initialVenueFloor,
  venueSectors,
  venueTables,
} from "../mock/venueMap.mock";
import { getTableDimensions } from "../utils/tableGeometry";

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

function createQrCodeUrl(tableId: string) {
  return `/qr/${tableId}`;
}

function getNewSectorPosition(index: number) {
  const column = index % 3;
  const row = Math.floor(index / 3);

  return {
    x: 40 + column * 560,
    y: 40 + row * 360,
  };
}

function getNextTablePosition(tablesInSector: VenueTable[]) {
  const index = tablesInSector.length;
  const column = index % 4;
  const row = Math.floor(index / 4);

  return {
    x: 24 + column * 130,
    y: 24 + row * 112,
  };
}

function cloneSnapshot(snapshot: VenueMapSnapshot): VenueMapSnapshot {
  return {
    floor: snapshot.floor,
    sectors: snapshot.sectors.map((sector) => ({ ...sector })),
    tables: snapshot.tables.map((table) => ({ ...table })),
  };
}

function clampTableToSector(table: VenueTable, sector: VenueSector) {
  const dimensions = getTableDimensions(table.shape);
  const maxX = Math.max(0, sector.width - dimensions.width - 24);
  const maxY = Math.max(0, sector.height - dimensions.height - 74);

  return {
    ...table,
    x: Math.max(0, Math.min(table.x, maxX)),
    y: Math.max(0, Math.min(table.y, maxY)),
  };
}

const initialSnapshot: VenueMapSnapshot = {
  sectors: venueSectors,
  tables: venueTables,
  floor: initialVenueFloor,
};

export function useVenueMap() {
  const [snapshot, setSnapshot] = useState<VenueMapSnapshot>(cloneSnapshot(initialSnapshot));
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<VenueMapSnapshot>(cloneSnapshot(initialSnapshot));
  const [pastSnapshots, setPastSnapshots] = useState<VenueMapSnapshot[]>([]);
  const [futureSnapshots, setFutureSnapshots] = useState<VenueMapSnapshot[]>([]);
  const interactionLockedRef = useRef(false);

  const counters = useMemo(() => {
    const activeOrders = snapshot.tables.filter((table) => table.hasActiveOrder).length;

    return {
      sectors: snapshot.sectors.length,
      tables: snapshot.tables.length,
      activeOrders,
    };
  }, [snapshot]);

  const pushHistorySnapshot = (historySnapshot: VenueMapSnapshot) => {
    setPastSnapshots((currentPastSnapshots) => {
      const nextPastSnapshots = [...currentPastSnapshots, cloneSnapshot(historySnapshot)];

      return nextPastSnapshots.length > 50
        ? nextPastSnapshots.slice(nextPastSnapshots.length - 50)
        : nextPastSnapshots;
    });

    setFutureSnapshots([]);
  };

  const commitSnapshot = (nextSnapshot: VenueMapSnapshot, pushHistory = true) => {
    if (pushHistory) {
      pushHistorySnapshot(snapshot);
    }

    setSnapshot(cloneSnapshot(nextSnapshot));
  };

  const getSectorById = (sectorId: string) =>
    snapshot.sectors.find((sector) => sector.id === sectorId) ?? null;

  const getTablesBySectorId = (sectorId: string) =>
    snapshot.tables.filter((table) => table.sectorId === sectorId);

  const tableNumberExists = (sectorId: string, number: string, ignoredTableId?: string) =>
    snapshot.tables.some(
      (table) =>
        table.id !== ignoredTableId &&
        table.sectorId === sectorId &&
        table.number.trim().toLowerCase() === number.trim().toLowerCase(),
    );

  const sectorNameExists = (name: string, ignoredSectorId?: string) =>
    snapshot.sectors.some(
      (sector) =>
        sector.id !== ignoredSectorId &&
        sector.name.trim().toLowerCase() === name.trim().toLowerCase(),
    );

  const beginHistoryStep = () => {
    if (interactionLockedRef.current) {
      return;
    }

    pushHistorySnapshot(snapshot);
    interactionLockedRef.current = true;
  };

  const endHistoryStep = () => {
    interactionLockedRef.current = false;
  };

  const setFloor = (nextFloor: VenueFloorType) => {
    if (snapshot.floor === nextFloor) {
      return;
    }

    commitSnapshot({
      ...snapshot,
      floor: nextFloor,
    });
  };

  const createSector = (values: SectorMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);
    const normalizedIcon = values.icon.trim() || "☷";

    if (!normalizedName) {
      return { ok: false, message: "Naziv sektora je obavezno polje." };
    }

    if (sectorNameExists(normalizedName)) {
      return { ok: false, message: "Sektor sa ovim nazivom već postoji." };
    }

    const now = new Date().toISOString();
    const sectorId = createId("sector");
    const position = getNewSectorPosition(snapshot.sectors.length);

    const nextSector: VenueSector = {
      id: sectorId,
      name: normalizedName,
      emoji: normalizedIcon,
      x: position.x,
      y: position.y,
      width: 520,
      height: 300,
      createdAt: now,
      updatedAt: now,
    };

    const nextTables = snapshot.tables.map((table) =>
      values.tableIds.includes(table.id)
        ? clampTableToSector(
            {
              ...table,
              sectorId,
              updatedAt: now,
            },
            nextSector,
          )
        : table,
    );

    commitSnapshot({
      ...snapshot,
      sectors: [...snapshot.sectors, nextSector],
      tables: nextTables,
    });

    return { ok: true };
  };

  const updateSector = (sectorId: string, values: SectorMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);
    const normalizedIcon = values.icon.trim() || "☷";

    if (!normalizedName) {
      return { ok: false, message: "Naziv sektora je obavezno polje." };
    }

    const currentSector = snapshot.sectors.find((sector) => sector.id === sectorId);

    if (!currentSector) {
      return { ok: false, message: "Sektor nije pronađen." };
    }

    if (sectorNameExists(normalizedName, sectorId)) {
      return { ok: false, message: "Sektor sa ovim nazivom već postoji." };
    }

    const now = new Date().toISOString();
    const fallbackSector = snapshot.sectors.find((sector) => sector.id !== sectorId);

    const updatedSector: VenueSector = {
      ...currentSector,
      name: normalizedName,
      emoji: normalizedIcon,
      updatedAt: now,
    };

    const nextSectors = snapshot.sectors.map((sector) =>
      sector.id === sectorId ? updatedSector : sector,
    );

    const nextTables = snapshot.tables.map((table) => {
      if (values.tableIds.includes(table.id)) {
        return clampTableToSector(
          {
            ...table,
            sectorId,
            updatedAt: now,
          },
          updatedSector,
        );
      }

      if (table.sectorId === sectorId && !values.tableIds.includes(table.id) && fallbackSector) {
        return clampTableToSector(
          {
            ...table,
            sectorId: fallbackSector.id,
            updatedAt: now,
          },
          fallbackSector,
        );
      }

      return table;
    });

    commitSnapshot({
      ...snapshot,
      sectors: nextSectors,
      tables: nextTables,
    });

    return { ok: true };
  };

  const deleteSector = (sectorId: string): ActionResult => {
    const targetSector = snapshot.sectors.find((sector) => sector.id === sectorId);

    if (!targetSector) {
      return { ok: false, message: "Sektor nije pronađen." };
    }

    if (snapshot.sectors.length === 1) {
      return { ok: false, message: "Ne možete obrisati jedini sektor u lokalu." };
    }

    const sectorTables = snapshot.tables.filter((table) => table.sectorId === sectorId);
    const hasBlockedTable = sectorTables.some((table) => table.hasActiveOrder);

    if (hasBlockedTable) {
      return {
        ok: false,
        message: "Sektor sadrži sto sa aktivnom narudžbinom. Prvo zatvorite sto.",
      };
    }

    const fallbackSector = snapshot.sectors.find((sector) => sector.id !== sectorId);

    if (!fallbackSector) {
      return { ok: false, message: "Nije pronađen rezervni sektor za premeštanje stolova." };
    }

    const now = new Date().toISOString();

    const nextTables = snapshot.tables.map((table) =>
      table.sectorId === sectorId
        ? clampTableToSector(
            {
              ...table,
              sectorId: fallbackSector.id,
              updatedAt: now,
            },
            fallbackSector,
          )
        : table,
    );

    commitSnapshot({
      ...snapshot,
      sectors: snapshot.sectors.filter((sector) => sector.id !== sectorId),
      tables: nextTables,
    });

    return { ok: true };
  };

  const createTable = (values: TableFormValues): ActionResult => {
    const normalizedNumber = normalizeText(values.number);

    if (!values.sectorId) {
      return { ok: false, message: "Sektor je obavezno polje." };
    }

    if (!normalizedNumber) {
      return { ok: false, message: "Broj stola je obavezno polje." };
    }

    const targetSector = snapshot.sectors.find((sector) => sector.id === values.sectorId);

    if (!targetSector) {
      return { ok: false, message: "Izabrani sektor ne postoji." };
    }

    if (tableNumberExists(values.sectorId, normalizedNumber)) {
      return { ok: false, message: "Broj ovog stola već postoji u ovom sektoru." };
    }

    if (!Number.isFinite(values.seats) || values.seats < 1 || values.seats > 12) {
      return { ok: false, message: "Broj mesta mora biti između 1 i 12." };
    }

    const now = new Date().toISOString();
    const tableId = createId("table");
    const position = getNextTablePosition(snapshot.tables.filter((table) => table.sectorId === values.sectorId));

    const nextTable: VenueTable = {
      id: tableId,
      sectorId: values.sectorId,
      number: normalizedNumber,
      seats: values.seats,
      shape: values.shape,
      x: position.x,
      y: position.y,
      qrCodeUrl: createQrCodeUrl(tableId),
      hasActiveOrder: false,
      createdAt: now,
      updatedAt: now,
    };

    commitSnapshot({
      ...snapshot,
      tables: [...snapshot.tables, clampTableToSector(nextTable, targetSector)],
    });

    return { ok: true };
  };

  const updateTable = (tableId: string, values: TableFormValues): ActionResult => {
    const normalizedNumber = normalizeText(values.number);

    if (!normalizedNumber) {
      return { ok: false, message: "Broj stola je obavezno polje." };
    }

    const targetSector = snapshot.sectors.find((sector) => sector.id === values.sectorId);

    if (!targetSector) {
      return { ok: false, message: "Izabrani sektor ne postoji." };
    }

    if (tableNumberExists(values.sectorId, normalizedNumber, tableId)) {
      return { ok: false, message: "Broj ovog stola već postoji u ovom sektoru." };
    }

    if (!Number.isFinite(values.seats) || values.seats < 1 || values.seats > 12) {
      return { ok: false, message: "Broj mesta mora biti između 1 i 12." };
    }

    const now = new Date().toISOString();

    const nextTables = snapshot.tables.map((table) =>
      table.id === tableId
        ? clampTableToSector(
            {
              ...table,
              sectorId: values.sectorId,
              number: normalizedNumber,
              seats: values.seats,
              shape: values.shape,
              updatedAt: now,
            },
            targetSector,
          )
        : table,
    );

    commitSnapshot({
      ...snapshot,
      tables: nextTables,
    });

    return { ok: true };
  };

  const deleteTable = (tableId: string): ActionResult => {
    const table = snapshot.tables.find((currentTable) => currentTable.id === tableId);

    if (!table) {
      return { ok: false, message: "Sto nije pronađen." };
    }

    if (table.hasActiveOrder) {
      return {
        ok: false,
        message: "Ovaj sto nije moguće ukloniti dok postoji aktivna narudžbina. Zatvorite sto pre brisanja.",
      };
    }

    commitSnapshot({
      ...snapshot,
      tables: snapshot.tables.filter((currentTable) => currentTable.id !== tableId),
    });

    return { ok: true };
  };

  const moveTable = (tableId: string, x: number, y: number) => {
    const now = new Date().toISOString();

    setSnapshot((currentSnapshot) => ({
      ...currentSnapshot,
      tables: currentSnapshot.tables.map((table) =>
        table.id === tableId
          ? {
              ...table,
              x,
              y,
              updatedAt: now,
            }
          : table,
      ),
    }));
  };

  const moveSector = (sectorId: string, x: number, y: number) => {
    const now = new Date().toISOString();

    setSnapshot((currentSnapshot) => ({
      ...currentSnapshot,
      sectors: currentSnapshot.sectors.map((sector) =>
        sector.id === sectorId
          ? {
              ...sector,
              x,
              y,
              updatedAt: now,
            }
          : sector,
      ),
    }));
  };

  const resizeSector = (sectorId: string, x: number, y: number, width: number, height: number) => {
    const now = new Date().toISOString();

    setSnapshot((currentSnapshot) => {
      const targetSector = currentSnapshot.sectors.find((sector) => sector.id === sectorId);

      if (!targetSector) {
        return currentSnapshot;
      }

      const resizedSector: VenueSector = {
        ...targetSector,
        x,
        y,
        width,
        height,
        updatedAt: now,
      };

      return {
        ...currentSnapshot,
        sectors: currentSnapshot.sectors.map((sector) =>
          sector.id === sectorId ? resizedSector : sector,
        ),
        tables: currentSnapshot.tables.map((table) =>
          table.sectorId === sectorId
            ? {
                ...clampTableToSector(table, resizedSector),
                updatedAt: now,
              }
            : table,
        ),
      };
    });
  };

  const saveLayout = (): ActionResult => {
    const savedSnapshot = cloneSnapshot(snapshot);

    setLastSavedSnapshot(savedSnapshot);
    setPastSnapshots([]);
    setFutureSnapshots([]);
    interactionLockedRef.current = false;

    return { ok: true };
  };

  const resetUnsavedChanges = () => {
    pushHistorySnapshot(snapshot);
    setSnapshot(cloneSnapshot(lastSavedSnapshot));
    interactionLockedRef.current = false;
  };

  const undo = () => {
    if (!pastSnapshots.length) {
      return;
    }

    const previousSnapshot = pastSnapshots[pastSnapshots.length - 1];

    setPastSnapshots((currentPastSnapshots) => currentPastSnapshots.slice(0, -1));
    setFutureSnapshots((currentFutureSnapshots) => [cloneSnapshot(snapshot), ...currentFutureSnapshots]);
    setSnapshot(cloneSnapshot(previousSnapshot));
    interactionLockedRef.current = false;
  };

  const redo = () => {
    if (!futureSnapshots.length) {
      return;
    }

    const [nextSnapshot, ...restFutureSnapshots] = futureSnapshots;

    setFutureSnapshots(restFutureSnapshots);
    setPastSnapshots((currentPastSnapshots) => [...currentPastSnapshots, cloneSnapshot(snapshot)]);
    setSnapshot(cloneSnapshot(nextSnapshot));
    interactionLockedRef.current = false;
  };

  return {
    sectors: snapshot.sectors,
    tables: snapshot.tables,
    floor: snapshot.floor,
    counters,
    canUndo: pastSnapshots.length > 0,
    canRedo: futureSnapshots.length > 0,
    setFloor,
    getSectorById,
    getTablesBySectorId,
    beginHistoryStep,
    endHistoryStep,
    undo,
    redo,
    createSector,
    updateSector,
    deleteSector,
    createTable,
    updateTable,
    deleteTable,
    moveTable,
    moveSector,
    resizeSector,
    saveLayout,
    resetUnsavedChanges,
  };
}