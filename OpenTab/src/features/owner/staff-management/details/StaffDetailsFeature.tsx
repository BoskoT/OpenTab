import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { routes } from "../../../../app/routes";
import type {
    GoalFormValues,
    GoalMetric,
} from "../../../../entities/analytics/analytics.types";
import type {
    StaffDetailsFormValues,
    StaffDetailsTab,
} from "../../../../entities/staff/staff-details.types";
import { GoalModal } from "../../analytics/components/GoalModal";
import {
    StaffDetailsContent,
    type StaffDetailsGoalSummary,
} from "./components/StaffDetailsContent";
import { StaffDetailsProfilePanel } from "./components/StaffDetailsProfilePanel";
import { StaffDetailsTabs } from "./components/StaffDetailsTabs";
import { useStaff } from "../hooks/useStaff";
import { createStaffDetailsData } from "./mock/staffDetails.mock";
import { AppModal } from "../../../../shared/modals/AppModal";
import { ConfirmModal } from "../../../../shared/modals/ConfirmModal";
import { ModalActions } from "../../../../shared/modals/ModalActions";
import { GlassDatePicker } from "../../../../shared/forms/GlassDatePicker";
import { GlassDropdown } from "../../../../shared/forms/GlassDropdown";
import type { ActionResult } from "../../../../shared/types/action.types";
import { Toast } from "../../../../shared/feedback/Toast";
import { GlassButton } from "../../../../shared/ui/GlassButton";

type ToastState = {
    id: number;
    message: string;
} | null;

type ShiftType = "Jutarnja" | "Popodnevna" | "Večernja";

type ShiftDraft = {
    date: string;
    startTime: string;
    endTime: string;
    sector: string;
    type: ShiftType;
};

type ConfirmState = "deactivate" | "delete" | null;

const sectorOptions = [
    { label: "Glavna sala", value: "Glavna sala", icon: "◎" },
    { label: "Terasa", value: "Terasa", icon: "◇" },
    { label: "Bašta", value: "Bašta", icon: "◆" },
    { label: "Šank", value: "Šank", icon: "◈" },
    { label: "VIP separe", value: "VIP separe", icon: "✦" },
];

function getTodayInputDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseInputDate(value: string) {
    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
}

function getDayDiff(startDate: Date, endDate: Date) {
    const oneDay = 24 * 60 * 60 * 1000;

    return Math.round((endDate.getTime() - startDate.getTime()) / oneDay);
}

function getDisplayDate(value: string) {
    const date = parseInputDate(value);

    if (!date) return { day: "—", date: value };

    const dayNames = ["Nedelja", "Ponedeljak", "Utorak", "Sreda", "Četvrtak", "Petak", "Subota"];
    const day = `${date.getDate()}`.padStart(2, "0");
    const month = `${date.getMonth() + 1}`.padStart(2, "0");

    return {
        day: dayNames[date.getDay()],
        date: `${day}.${month}.`,
    };
}

function createShiftFromDraft(id: string, draft: ShiftDraft) {
    const displayDate = getDisplayDate(draft.date);

    return {
        id,
        day: displayDate.day,
        date: displayDate.date,
        inputDate: draft.date,
        startTime: draft.startTime,
        endTime: draft.endTime,
        time: `${draft.startTime} - ${draft.endTime}`,
        sector: draft.sector,
        type: draft.type,
        status: "confirmed" as const,
    };
}

function createInitialValues(data: ReturnType<typeof createStaffDetailsData>): StaffDetailsFormValues {
    return {
        fullName: data.profile.fullName,
        username: data.profile.username,
        email: data.profile.email,
        phone: data.profile.phone,
        role: data.profile.role,
        salary: data.profile.salary,
        hireDate: data.profile.hireDate,
        birthday: data.profile.birthday,
        gender: data.profile.gender,
        shiftType: data.profile.shiftType,
        status: data.profile.status,
        note: data.profile.note,
    };
}

function getMetricLabel(metric: GoalMetric) {
    if (metric === "orders") return "Cilj narudžbina";
    if (metric === "tables") return "Cilj stolova";
    return "Cilj prihoda";
}

function getGoalPace(metric: GoalMetric) {
    if (metric === "orders") return 0.64;
    if (metric === "tables") return 0.68;
    return 0.72;
}

function calculateGoalCurrentValue({
    metric,
    targetValue,
    startDate,
    endDate,
}: {
    metric: GoalMetric;
    targetValue: number;
    startDate: string;
    endDate: string;
}) {
    const start = parseInputDate(startDate);
    const end = parseInputDate(endDate);
    const today = parseInputDate(getTodayInputDate());

    if (!start || !end || !today || today < start) {
        return 0;
    }

    const totalDays = Math.max(getDayDiff(start, end) + 1, 1);
    const elapsedDays = Math.min(Math.max(getDayDiff(start, today) + 1, 0), totalDays);
    const elapsedRatio = elapsedDays / totalDays;
    const pace = getGoalPace(metric);

    return Math.min(Math.round(targetValue * elapsedRatio * pace), targetValue);
}

function ShiftModal({
    open,
    mode,
    workerName,
    draft,
    onChange,
    onClose,
    onSubmit,
}: {
    open: boolean;
    mode: "create" | "edit";
    workerName: string;
    draft: ShiftDraft;
    onChange: <K extends keyof ShiftDraft>(field: K, value: ShiftDraft[K]) => void;
    onClose: () => void;
    onSubmit: () => void;
}) {
    const shiftPresets = [
        { type: "Jutarnja", label: "Jutarnja", time: "08:00 - 16:00", startTime: "08:00", endTime: "16:00" },
        { type: "Popodnevna", label: "Popodnevna", time: "14:00 - 22:00", startTime: "14:00", endTime: "22:00" },
        { type: "Večernja", label: "Večernja", time: "16:00 - 00:00", startTime: "16:00", endTime: "00:00" },
    ] satisfies Array<{
        type: ShiftType;
        label: string;
        time: string;
        startTime: string;
        endTime: string;
    }>;

    const applyPreset = (preset: (typeof shiftPresets)[number]) => {
        onChange("type", preset.type);
        onChange("startTime", preset.startTime);
        onChange("endTime", preset.endTime);
    };

    return (
        <AppModal
            open={open}
            title={mode === "create" ? "Dodaj smenu" : "Izmeni smenu"}
            subtitle={mode === "create" ? `Nova smena za radnika: ${workerName}` : `Ažuriranje smene za radnika: ${workerName}`}
            onClose={onClose}
            containerClassName="add-shift-modal"
            bodyClassName="add-shift-modal-body"
            footer={
                <ModalActions
                    cancelLabel="Otkaži"
                    confirmLabel={mode === "create" ? "Sačuvaj smenu" : "Sačuvaj izmene"}
                    onCancel={onClose}
                    onConfirm={onSubmit}
                />
            }
        >
            <div className="shift-modal-intro">
                <span>Raspored smene</span>
                <p>Izaberi datum, sektor i satnicu. Prečice samo popunjavaju vreme, a satnicu možeš ručno promeniti.</p>
            </div>

            <div className="shift-modal-grid">
                <GlassDatePicker
                    label="Datum smene"
                    value={draft.date}
                    onChange={(date) => onChange("date", date)}
                />

                <div className="modal-field add-shift-sector-field">
                    <label>Sektor</label>

                    <GlassDropdown
                        value={draft.sector}
                        options={sectorOptions}
                        onChange={(sector) => onChange("sector", sector)}
                        placeholder="Izaberite sektor"
                        triggerClassName="modal-dropdown add-shift-sector-trigger"
                    />
                </div>
            </div>

            <div className="modal-field shift-preset-section">
                <label>Prečice za smenu</label>

                <div className="shift-preset-pills">
                    {shiftPresets.map((preset) => (
                        <button
                            key={preset.type}
                            type="button"
                            className={`shift-preset-pill ${draft.type === preset.type ? "active" : ""}`.trim()}
                            onClick={() => applyPreset(preset)}
                        >
                            <strong>{preset.label}</strong>
                            <span>{preset.time}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="modal-field staff-details-time-section">
                <label>Ručna satnica</label>

                <div className="staff-details-time-grid">
                    <div className="shift-time-field">
                        <span>Od</span>
                        <input
                            type="time"
                            value={draft.startTime}
                            onChange={(event) => onChange("startTime", event.target.value)}
                        />
                    </div>

                    <div className="shift-time-field">
                        <span>Do</span>
                        <input
                            type="time"
                            value={draft.endTime}
                            onChange={(event) => onChange("endTime", event.target.value)}
                        />
                    </div>
                </div>
            </div>
        </AppModal>
    );
}

export function StaffDetailsFeature() {
    const navigate = useNavigate();
    const { workerId = "" } = useParams();
    const staff = useStaff();

    const baseWorker = staff.staff.find((worker) => worker.id === workerId) ?? null;

    const data = useMemo(
        () => createStaffDetailsData(workerId || "1", baseWorker),
        [baseWorker, workerId],
    );

    const [activeTab, setActiveTab] = useState<StaffDetailsTab>("tables");
    const [values, setValues] = useState<StaffDetailsFormValues>(() => createInitialValues(data));
    const [initialValues, setInitialValues] = useState<StaffDetailsFormValues>(() => createInitialValues(data));
    const [toast, setToast] = useState<ToastState>(null);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
    const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
    const [confirmState, setConfirmState] = useState<ConfirmState>(null);
    const [schedule, setSchedule] = useState(data.schedule);
    const [shiftDraft, setShiftDraft] = useState<ShiftDraft>({
        date: getTodayInputDate(),
        startTime: "16:00",
        endTime: "00:00",
        sector: "Glavna sala",
        type: "Večernja",
    });
    const [workerGoals, setWorkerGoals] = useState<StaffDetailsGoalSummary[]>([]);

    useEffect(() => {
        const nextValues = createInitialValues(data);
        const initialGoalStartDate = "2026-06-01";
        const initialGoalEndDate = "2026-06-30";
        const initialGoalTarget = 650000;

        setValues(nextValues);
        setInitialValues(nextValues);
        setActiveTab("tables");
        setSchedule(data.schedule);
        setEditingShiftId(null);
        setIsShiftModalOpen(false);
        setConfirmState(null);
        setWorkerGoals([
            {
                id: `initial-goal-${data.profile.id}`,
                label: "Cilj prihoda",
                metric: "revenue",
                targetValue: initialGoalTarget,
                currentValue: calculateGoalCurrentValue({
                    metric: "revenue",
                    targetValue: initialGoalTarget,
                    startDate: initialGoalStartDate,
                    endDate: initialGoalEndDate,
                }),
                startDate: initialGoalStartDate,
                endDate: initialGoalEndDate,
                bonus: "5000 RSD",
            },
        ]);
    }, [data]);

    const hasChanges = JSON.stringify(values) !== JSON.stringify(initialValues);

    const setField = <K extends keyof StaffDetailsFormValues>(field: K, value: StaffDetailsFormValues[K]) => {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }));
    };

    const setShiftField = <K extends keyof ShiftDraft>(field: K, value: ShiftDraft[K]) => {
        setShiftDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }));
    };

    const showToast = (message: string) => {
        setToast({
            id: Date.now(),
            message,
        });

        window.setTimeout(() => {
            setToast(null);
        }, 2800);
    };

    const saveChanges = () => {
        setInitialValues(values);
        showToast("Podaci radnika su sačuvani.");
    };

    const openCreateShiftModal = () => {
        setEditingShiftId(null);
        setShiftDraft({
            date: getTodayInputDate(),
            startTime: "16:00",
            endTime: "00:00",
            sector: "Glavna sala",
            type: "Večernja",
        });
        setIsShiftModalOpen(true);
    };

    const openEditShiftModal = (shiftId: string) => {
        const shift = schedule.find((item) => item.id === shiftId);

        if (!shift) {
            return;
        }

        setEditingShiftId(shiftId);
        setShiftDraft({
            date: shift.inputDate,
            startTime: shift.startTime,
            endTime: shift.endTime,
            sector: shift.sector,
            type: shift.type,
        });
        setIsShiftModalOpen(true);
    };

    const saveShift = () => {
        if (editingShiftId) {
            setSchedule((currentSchedule) =>
                currentSchedule.map((shift) =>
                    shift.id === editingShiftId
                        ? {
                            ...shift,
                            ...createShiftFromDraft(shift.id, shiftDraft),
                        }
                        : shift,
                ),
            );
            showToast(`Smena za "${values.fullName}" je izmenjena.`);
        } else {
            setSchedule((currentSchedule) => [
                createShiftFromDraft(`shift-${Date.now()}`, shiftDraft),
                ...currentSchedule,
            ]);
            showToast(`Smena za "${values.fullName}" je dodata u raspored.`);
        }

        setEditingShiftId(null);
        setIsShiftModalOpen(false);
    };

    const deleteShift = (shiftId: string) => {
        setSchedule((currentSchedule) => currentSchedule.filter((shift) => shift.id !== shiftId));
        showToast("Smena je uklonjena iz rasporeda.");
    };

    const toggleWorkerStatus = () => {
        if (values.status === "active") {
            setConfirmState("deactivate");
            return;
        }

        setValues((currentValues) => ({
            ...currentValues,
            status: "active",
        }));
        setInitialValues((currentValues) => ({
            ...currentValues,
            status: "active",
        }));
        showToast("Radnik je ponovo aktiviran.");
    };

    const confirmDeactivateWorker = () => {
        setValues((currentValues) => ({
            ...currentValues,
            status: "inactive",
        }));
        setInitialValues((currentValues) => ({
            ...currentValues,
            status: "inactive",
        }));
        setConfirmState(null);
        showToast("Radnik je deaktiviran.");
    };

    const createGoalForWorker = (goalValues: GoalFormValues): ActionResult => {
        if (!Number.isFinite(goalValues.amount) || goalValues.amount <= 0) {
            return {
                ok: false,
                message: "Vrednost cilja mora biti veća od nule.",
            };
        }

        if (!goalValues.startDate || !goalValues.endDate) {
            return {
                ok: false,
                message: "Izaberite početni i krajnji datum cilja.",
            };
        }

        if (goalValues.startDate > goalValues.endDate) {
            return {
                ok: false,
                message: "Početni datum ne može biti posle krajnjeg datuma.",
            };
        }

        setWorkerGoals((currentGoals) => [
            {
                id: `goal-${Date.now()}`,
                label: getMetricLabel(goalValues.metric),
                metric: goalValues.metric,
                targetValue: goalValues.amount,
                currentValue: calculateGoalCurrentValue({
                    metric: goalValues.metric,
                    targetValue: goalValues.amount,
                    startDate: goalValues.startDate,
                    endDate: goalValues.endDate,
                }),
                startDate: goalValues.startDate,
                endDate: goalValues.endDate,
                bonus: goalValues.bonus.trim(),
            },
            ...currentGoals,
        ]);

        showToast(`Cilj za "${values.fullName}" je dodat.`);
        return { ok: true };
    };

    const goalStaffMembers = [
        {
            id: data.profile.id,
            fullName: values.fullName,
            username: values.username,
            role: values.role,
            rating: data.profile.rating,
            avatarUrl: data.profile.avatarUrl,
        },
    ];

    const headerAction =
        activeTab === "schedule"
            ? {
                label: "Dodaj smenu",
                icon: "+",
                onClick: openCreateShiftModal,
            }
            : activeTab === "performance"
                ? {
                    label: "Postavi cilj",
                    icon: "◎",
                    onClick: () => setIsGoalModalOpen(true),
                }
                : null;

    const deleteWorker = () => {
        setConfirmState("delete");
    };

    const confirmDeleteWorker = () => {
        if (baseWorker) {
            staff.deleteWorker(baseWorker.id);
        }

        setConfirmState(null);
        navigate(routes.owner.staff);
    };

    return (
        <div className="staff-details-layout">
            <div className="staff-details-header-shell">
                <div className="staff-details-header-card">
                    <div className="staff-details-header-left">
                        <button
                            type="button"
                            className="staff-details-back-button"
                            onClick={() => navigate(routes.owner.staff)}
                            aria-label="Nazad na osoblje"
                        >
                            <span className="staff-details-back-wash" />

                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M19 12H5" />
                                <path d="M12 19l-7-7 7-7" />
                            </svg>
                        </button>

                        <div className="map-title staff-details-title-wrapper">
                            <h1>Detalji radnika</h1>
                            <p>{values.fullName || "Novi radnik"} · {values.role} · @{values.username || "username"}</p>
                        </div>
                    </div>

                    {headerAction ? (
                        <div className="header-actions staff-details-header-actions">
                            <GlassButton variant="primary" onClick={headerAction.onClick}>
                                {headerAction.icon} {headerAction.label}
                            </GlassButton>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="staff-details-main">
                <StaffDetailsProfilePanel
                    profile={data.profile}
                    values={values}
                    roles={staff.roles}
                    hasChanges={hasChanges}
                    onChange={setField}
                    onSave={saveChanges}
                    onToggleStatus={toggleWorkerStatus}
                    onDelete={deleteWorker}
                />

                <section className="staff-details-content-card">
                    <div className="staff-details-content-header only-tabs">
                        <StaffDetailsTabs value={activeTab} onChange={setActiveTab} />
                    </div>

                    <StaffDetailsContent
                        data={{
                            ...data,
                            profile: {
                                ...data.profile,
                                ...values,
                            },
                            schedule,
                        }}
                        activeTab={activeTab}
                        goals={workerGoals}
                        onEditShift={openEditShiftModal}
                        onDeleteShift={deleteShift}
                    />
                </section>
            </div>

            <GoalModal
                open={isGoalModalOpen}
                staffMembers={goalStaffMembers}
                initialTargetMode="single"
                onClose={() => setIsGoalModalOpen(false)}
                onSubmit={createGoalForWorker}
            />

            <ShiftModal
                open={isShiftModalOpen}
                mode={editingShiftId ? "edit" : "create"}
                workerName={values.fullName}
                draft={shiftDraft}
                onChange={setShiftField}
                onClose={() => {
                    setIsShiftModalOpen(false);
                    setEditingShiftId(null);
                }}
                onSubmit={saveShift}
            />

            <ConfirmModal
                open={confirmState === "deactivate"}
                title="Deaktivirati nalog?"
                message={`Radnik ${values.fullName} više neće moći da koristi nalog dok ga ponovo ne aktiviraš.`}
                confirmLabel="Deaktiviraj"
                danger
                onClose={() => setConfirmState(null)}
                onConfirm={confirmDeactivateWorker}
            />

            <ConfirmModal
                open={confirmState === "delete"}
                title="Obrisati radnika?"
                message={`Ova akcija uklanja radnika ${values.fullName} iz liste osoblja.`}
                confirmLabel="Obriši"
                danger
                onClose={() => setConfirmState(null)}
                onConfirm={confirmDeleteWorker}
            />

            {toast ? <Toast key={toast.id} message={toast.message} /> : null}
        </div>
    );
}