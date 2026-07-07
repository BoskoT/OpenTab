import { useMemo, useState } from "react";
import type {
  AnalyticsKpi,
  AnalyticsPeriod,
  CustomAnalyticsRange,
  GoalFormValues,
  GoalMetric,
  RevenueGoal,
  RevenuePoint,
  StaffDetailAnalytics,
  StaffPerformanceRow,
  StaffSortColumn,
  StaffSortState,
  TopItemsSort,
} from "../../../../entities/analytics/analytics.types";
import type { ActionResult } from "../../../../shared/types/action.types";
import type { CurrentGoalCardItem } from "../components/CurrentGoalsCard";
import {
  analyticsDays,
  analyticsHeatmapBase,
  analyticsHeatmapMultipliers,
  analyticsHours,
  analyticsRevenueData,
  analyticsStaff,
  analyticsStaffMultipliers,
  analyticsTopItemsData,
} from "../mock/analytics.mock";

function formatCurrency(value: number) {
  return `${Math.round(value).toLocaleString("sr-RS")} RSD`;
}

function getRevenueLabels(period: AnalyticsPeriod) {
  if (period === "day") {
    return analyticsHours.map((hour) => `${hour}:00`);
  }

  if (period === "week") {
    return analyticsDays;
  }

  return ["Ned. 1", "Ned. 2", "Ned. 3", "Ned. 4", "Ned. 5", "Ned. 6"];
}

function getSafePeriod(period: AnalyticsPeriod): Exclude<AnalyticsPeriod, "custom"> {
  return period === "custom" ? "day" : period;
}

function createGoalId() {
  const value =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `goal-${value}`;
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function getInitialGoals(): RevenueGoal[] {
  return [
    {
      id: "goal-marko-week",
      staffId: "staff-marko",
      amount: 150000,
      metric: "revenue",
      startDate: "2026-04-15",
      endDate: "2026-04-22",
      bonus: "5000 RSD",
      createdAt: "2026-04-15T10:00:00.000Z",
    },
    {
      id: "goal-ana-week",
      staffId: "staff-ana",
      amount: 85,
      metric: "orders",
      startDate: "2026-04-15",
      endDate: "2026-04-22",
      bonus: "Slobodan dan",
      createdAt: "2026-04-15T10:00:00.000Z",
    },
    {
      id: "goal-stefan-week",
      staffId: "staff-stefan",
      amount: 42,
      metric: "tables",
      startDate: "2026-04-15",
      endDate: "2026-04-22",
      bonus: "Poklon vaučer",
      createdAt: "2026-04-15T10:00:00.000Z",
    },
  ];
}

function getMetricValue(row: Pick<StaffPerformanceRow, "revenue" | "orders" | "tables">, metric: GoalMetric) {
  if (metric === "orders") return row.orders;
  if (metric === "tables") return row.tables;
  return row.revenue;
}

export function getGoalMetricLabel(metric: GoalMetric | null) {
  if (metric === "orders") return "Narudžbine";
  if (metric === "tables") return "Stolovi";
  return "Prihod";
}

export function formatGoalValue(value: number, metric: GoalMetric | null) {
  if (metric === "orders") {
    return value === 1 ? "1 narudžbina" : `${value.toLocaleString("sr-RS")} narudžbina`;
  }

  if (metric === "tables") {
    return value === 1 ? "1 sto" : `${value.toLocaleString("sr-RS")} stolova`;
  }

  return `${value.toLocaleString("sr-RS")} RSD`;
}

export function formatGoalDateRange(startDate: string | null, endDate: string | null) {
  if (!startDate || !endDate) {
    return "Period nije podešen";
  }

  return `${startDate} · ${endDate}`;
}

export function useAnalyticsDashboard() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("day");
  const [customRange, setCustomRange] = useState<CustomAnalyticsRange>({
    startDate: "",
    endDate: "",
  });
  const [topItemsSort, setTopItemsSort] = useState<TopItemsSort>("revenue");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [staffSort, setStaffSort] = useState<StaffSortState>({
    column: "name",
    direction: "asc",
  });
  const [goals, setGoals] = useState<RevenueGoal[]>(() => getInitialGoals());

  const noData = period === "custom";

  const revenuePoints = useMemo<RevenuePoint[]>(() => {
    if (noData) {
      return [];
    }

    const safePeriod = getSafePeriod(period);
    const labels = getRevenueLabels(safePeriod);

    return analyticsRevenueData[safePeriod].map((value, index) => ({
      label: labels[index] ?? `${index + 1}`,
      value,
    }));
  }, [period, noData]);

  const totalRevenue = useMemo(
    () => revenuePoints.reduce((sum, point) => sum + point.value, 0),
    [revenuePoints],
  );

  const ordersCount = useMemo(() => {
    if (noData || totalRevenue === 0) {
      return 0;
    }

    const divisor = period === "day" ? 300 : 450;

    return Math.round(totalRevenue / divisor);
  }, [noData, period, totalRevenue]);

  const averageTicket = ordersCount > 0 ? Math.round(totalRevenue / ordersCount) : 0;

  const categories = useMemo(() => {
    const values = new Set<string>();

    Object.values(analyticsTopItemsData).forEach((items) => {
      items.forEach((item) => values.add(item.category));
    });

    return Array.from(values).sort((first, second) => first.localeCompare(second, "sr"));
  }, []);

  const topItems = useMemo(() => {
    if (noData) {
      return [];
    }

    const safePeriod = getSafePeriod(period);

    return [...analyticsTopItemsData[safePeriod]]
      .filter((item) => categoryFilter === "all" || item.category === categoryFilter)
      .sort((firstItem, secondItem) =>
        topItemsSort === "quantity"
          ? secondItem.quantity - firstItem.quantity
          : secondItem.revenue - firstItem.revenue,
      );
  }, [categoryFilter, noData, period, topItemsSort]);

  const heatmap = useMemo(() => {
    if (noData) {
      return [];
    }

    const safePeriod = getSafePeriod(period);
    const multiplier = analyticsHeatmapMultipliers[safePeriod];
    const maxValue = Math.max(...analyticsHeatmapBase.flat().map((value) => value * multiplier));

    return analyticsDays.flatMap((day, dayIndex) =>
      analyticsHours.map((hour, hourIndex) => {
        const value = Math.round((analyticsHeatmapBase[dayIndex]?.[hourIndex] ?? 0) * multiplier);

        return {
          day,
          hour,
          value,
          intensity: maxValue > 0 ? value / maxValue : 0,
        };
      }),
    );
  }, [noData, period]);

  const staffRows = useMemo<StaffPerformanceRow[]>(() => {
    if (noData) {
      return [];
    }

    const safePeriod = getSafePeriod(period);
    const multipliers = analyticsStaffMultipliers[safePeriod];

    const rows = analyticsStaff.map((staffMember, index) => {
      const revenue = Math.round(multipliers.revenue + index * 5000 * (safePeriod === "day" ? 0.2 : 1));
      const orders = multipliers.orders + index * 3;
      const tables = multipliers.tables + index * 2;
      const activeGoal = goals.find((goal) => goal.staffId === staffMember.id) ?? null;
      const goalAmount = activeGoal?.amount ?? null;
      const goalMetric = activeGoal?.metric ?? null;
      const currentMetricValue = activeGoal ? getMetricValue({ revenue, orders, tables }, activeGoal.metric) : 0;
      const goalProgress = goalAmount ? Math.min((currentMetricValue / goalAmount) * 100, 100) : 0;

      return {
        ...staffMember,
        revenue,
        orders,
        tables,
        goalAmount,
        goalMetric,
        goalStartDate: activeGoal?.startDate ?? null,
        goalEndDate: activeGoal?.endDate ?? null,
        goalBonus: activeGoal?.bonus ?? null,
        goalProgress,
        goalCompleted: goalProgress >= 100,
      };
    });

    return [...rows].sort((firstRow, secondRow) => {
      const direction = staffSort.direction === "asc" ? 1 : -1;

      if (staffSort.column === "name") {
        return firstRow.fullName.localeCompare(secondRow.fullName, "sr") * direction;
      }

      const getValue = (row: StaffPerformanceRow, column: StaffSortColumn) => {
        if (column === "revenue") return row.revenue;
        if (column === "orders") return row.orders;
        if (column === "tables") return row.tables;
        if (column === "rating") return row.rating;
        if (column === "goal") return row.goalAmount ?? 0;
        return 0;
      };

      return (getValue(firstRow, staffSort.column) - getValue(secondRow, staffSort.column)) * direction;
    });
  }, [goals, noData, period, staffSort]);

  const currentGoals = useMemo<CurrentGoalCardItem[]>(() => {
    return goals
      .map((goal) => {
        const staffMember = analyticsStaff.find((staff) => staff.id === goal.staffId);
        const row = staffRows.find((staff) => staff.id === goal.staffId);

        if (!staffMember) {
          return null;
        }

        const currentValue = row ? getMetricValue(row, goal.metric) : 0;
        const progress = goal.amount > 0 ? Math.min((currentValue / goal.amount) * 100, 100) : 0;

        return {
          id: goal.id,
          staffId: goal.staffId,
          staffName: staffMember.fullName,
          username: staffMember.username,
          amount: goal.amount,
          currentValue,
          metric: goal.metric,
          progress,
          completed: progress >= 100,
          startDate: goal.startDate,
          endDate: goal.endDate,
          bonus: goal.bonus,
        };
      })
      .filter((goal): goal is CurrentGoalCardItem => goal !== null);
  }, [goals, staffRows]);

  const kpis = useMemo<AnalyticsKpi[]>(
    () => [
      {
        id: "revenue",
        title: "Ukupan prihod",
        icon: "💰",
        value: formatCurrency(totalRevenue),
        trend: noData
          ? undefined
          : {
              value: "▲ 8.2%",
              direction: "up",
              label: "u odnosu na prethodni period",
            },
      },
      {
        id: "orders",
        title: "Broj narudžbina",
        icon: "📦",
        value: ordersCount.toLocaleString("sr-RS"),
        trend: noData
          ? undefined
          : {
              value: "▲ 4.1%",
              direction: "up",
              label: "u odnosu na prethodni period",
            },
      },
      {
        id: "average-ticket",
        title: "Prosečan račun",
        icon: "📊",
        value: formatCurrency(averageTicket),
        trend: noData
          ? undefined
          : {
              value: "▼ 1.3%",
              direction: "down",
              label: "u odnosu na prethodni period",
            },
      },
      {
        id: "staff",
        title: "Aktivni konobari",
        icon: "👥",
        value: noData ? "0" : analyticsStaff.length.toLocaleString("sr-RS"),
      },
    ],
    [averageTicket, noData, ordersCount, totalRevenue],
  );

  const periodLabel = useMemo(() => {
    if (period === "day") return "Danas";
    if (period === "week") return "Ova nedelja";
    if (period === "month") return "Ovaj mesec";

    if (customRange.startDate && customRange.endDate) {
      return `${customRange.startDate} · ${customRange.endDate}`;
    }

    return "Prilagođeni period";
  }, [customRange, period]);

  const setSortColumn = (column: StaffSortColumn) => {
    setStaffSort((currentSort) =>
      currentSort.column === column
        ? {
            column,
            direction: currentSort.direction === "asc" ? "desc" : "asc",
          }
        : {
            column,
            direction: column === "name" ? "asc" : "desc",
          },
    );
  };

  const setCustomPeriod = (range: CustomAnalyticsRange): ActionResult => {
    if (!range.startDate || !range.endDate) {
      return {
        ok: false,
        message: "Unesite početni i krajnji datum.",
      };
    }

    if (range.startDate > range.endDate) {
      return {
        ok: false,
        message: "Početni datum ne može biti posle krajnjeg datuma.",
      };
    }

    setCustomRange(range);
    setPeriod("custom");

    return {
      ok: true,
    };
  };

  const createGoal = (values: GoalFormValues): ActionResult => {
    if (!Number.isFinite(values.amount) || values.amount <= 0) {
      return {
        ok: false,
        message: "Vrednost cilja mora biti veća od nule.",
      };
    }

    if (!values.startDate || !values.endDate) {
      return {
        ok: false,
        message: "Izaberite početni i krajnji datum cilja.",
      };
    }

    if (values.startDate > values.endDate) {
      return {
        ok: false,
        message: "Početni datum cilja ne može biti posle krajnjeg datuma.",
      };
    }

    let targetStaffIds: string[] = [];

    if (values.targetMode === "all") {
      targetStaffIds = analyticsStaff.map((staffMember) => staffMember.id);
    }

    if (values.targetMode === "single") {
      targetStaffIds = values.singleStaffId ? [values.singleStaffId] : [];
    }

    if (values.targetMode === "multiple") {
      targetStaffIds = values.selectedStaffIds;
    }

    if (targetStaffIds.length === 0) {
      return {
        ok: false,
        message: "Izaberite bar jednog konobara.",
      };
    }

    const normalizedBonus = normalizeText(values.bonus);
    const now = new Date().toISOString();

    setGoals((currentGoals) => {
      const filteredGoals = currentGoals.filter(
        (goal) => !targetStaffIds.includes(goal.staffId),
      );

      const nextGoals = targetStaffIds.map((staffId) => ({
        id: createGoalId(),
        staffId,
        amount: values.amount,
        metric: values.metric,
        startDate: values.startDate,
        endDate: values.endDate,
        bonus: normalizedBonus,
        createdAt: now,
      }));

      return [...filteredGoals, ...nextGoals];
    });

    return {
      ok: true,
    };
  };

  const getStaffDetail = (staffId: string): StaffDetailAnalytics | null => {
    const row = staffRows.find((staffMember) => staffMember.id === staffId);

    if (!row) {
      return null;
    }

    const activityByDay = analyticsDays.map((day, index) => ({
      label: day,
      revenue: Math.round(row.revenue * (0.08 + index * 0.018)),
      orders: Math.max(1, Math.round(row.orders * (0.08 + index * 0.017))),
    }));

    return {
      ...row,
      activityByDay,
      topItems: [
        { name: "Espresso", quantity: 42 },
        { name: "Domaća limunada", quantity: 31 },
        { name: "Cappuccino", quantity: 27 },
      ],
      ratingTrend: [
        { label: "Pre 4 ned.", rating: Math.max(4.1, row.rating - 0.3) },
        { label: "Pre 3 ned.", rating: Math.max(4.1, row.rating - 0.2) },
        { label: "Pre 2 ned.", rating: Math.max(4.1, row.rating - 0.1) },
        { label: "Sada", rating: row.rating },
      ],
    };
  };

  return {
    period,
    periodLabel,
    customRange,
    noData,
    kpis,
    revenuePoints,
    topItems,
    topItemsSort,
    categoryFilter,
    categories,
    heatmap,
    staffRows,
    staffSort,
    staffMembers: analyticsStaff,
    currentGoals,
    setPeriod,
    setCustomPeriod,
    setTopItemsSort,
    setCategoryFilter,
    setSortColumn,
    createGoal,
    getStaffDetail,
  };
}