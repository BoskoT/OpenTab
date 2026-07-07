import { useMemo, useState } from "react";
import type {
  MenuCategory,
  MenuItem,
  MenuItemFormValues,
  MenuItemStatus,
} from "../../../../entities/menu/menu.types";
import { menuCategories as initialCategories, menuItems as initialMenuItems } from "../mock/menu.mock";

export type MenuStatusFilter = "all" | MenuItemStatus;

type ActionResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      message: string;
    };

type CategoryMutationValues = {
  name: string;
  emoji: string;
  itemIds: string[];
};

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

function normalizeMenuItemValues(values: MenuItemFormValues): MenuItemFormValues {
  return {
    name: normalizeText(values.name),
    description: values.description.trim(),
    composition: values.composition.trim(),
    price: Number(values.price),
    categoryId: values.categoryId,
    imageUrl: values.imageUrl.trim(),
    optionGroups: values.optionGroups
      .map((group) => ({
        ...group,
        name: normalizeText(group.name),
        options: group.options
          .map((option) => ({
            ...option,
            name: normalizeText(option.name),
            priceDelta: Number(option.priceDelta),
          }))
          .filter((option) => option.name.length > 0),
      }))
      .filter((group) => group.name.length > 0),
  };
}

export function useMenu() {
  const [items, setItems] = useState<MenuItem[]>(initialMenuItems);
  const [categories, setCategories] = useState<MenuCategory[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState<MenuStatusFilter>("all");

  const activeCategories = useMemo(
    () => categories.filter((category) => category.active),
    [categories],
  );

  const filteredItems = useMemo(() => {
  const normalizedSearch = search.trim().toLowerCase();

  return items
    .filter((item) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.description.toLowerCase().includes(normalizedSearch);

      const matchesCategory = categoryId === "all" || item.categoryId === categoryId;
      const matchesStatus = status === "all" || item.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((firstItem, secondItem) => {
      if (firstItem.status !== secondItem.status) {
        return firstItem.status === "active" ? -1 : 1;
      }

      return firstItem.name.localeCompare(secondItem.name, "sr-Latn", {
        sensitivity: "base",
      });
    });
}, [items, search, categoryId, status]);

  const counters = useMemo(() => {
    const active = items.filter((item) => item.status === "active").length;

    return {
      all: items.length,
      active,
      inactive: items.length - active,
    };
  }, [items]);

  const getCategoryById = (id: string) => categories.find((category) => category.id === id);

  const createItem = (values: MenuItemFormValues) => {
    const now = new Date().toISOString();
    const normalizedValues = normalizeMenuItemValues(values);

    const item: MenuItem = {
      id: createId("menu-item"),
      ...normalizedValues,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    setItems((currentItems) => [item, ...currentItems]);
  };

  const updateItem = (itemId: string, values: MenuItemFormValues) => {
    const normalizedValues = normalizeMenuItemValues(values);
    const updatedAt = new Date().toISOString();

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              ...normalizedValues,
              updatedAt,
            }
          : item,
      ),
    );
  };

  const toggleStatus = (itemId: string) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: item.status === "active" ? "inactive" : "active",
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
  };

  const deleteItem = (itemId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
  };

  const createCategory = (values: CategoryMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);

    if (normalizedName.length === 0) {
      return {
        ok: false,
        message: "Naziv kategorije je obavezan.",
      };
    }

    const exists = categories.some(
      (category) => category.name.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (exists) {
      return {
        ok: false,
        message: "Kategorija sa ovim nazivom već postoji.",
      };
    }

    const now = new Date().toISOString();
    const nextCategoryId = createId("category");

    const category: MenuCategory = {
      id: nextCategoryId,
      name: normalizedName,
      emoji: values.emoji || "☷",
      active: true,
      createdAt: now,
      updatedAt: now,
    };

    setCategories((currentCategories) => [...currentCategories, category]);

    setItems((currentItems) =>
      currentItems.map((item) =>
        values.itemIds.includes(item.id)
          ? {
              ...item,
              categoryId: nextCategoryId,
              updatedAt: now,
            }
          : item,
      ),
    );

    return { ok: true };
  };

  const updateCategory = (categoryIdToUpdate: string, values: CategoryMutationValues): ActionResult => {
    const normalizedName = normalizeText(values.name);

    if (normalizedName.length === 0) {
      return {
        ok: false,
        message: "Naziv kategorije je obavezan.",
      };
    }

    const exists = categories.some(
      (category) =>
        category.id !== categoryIdToUpdate &&
        category.name.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (exists) {
      return {
        ok: false,
        message: "Kategorija sa ovim nazivom već postoji.",
      };
    }

    const categoryExists = categories.some((category) => category.id === categoryIdToUpdate);

    if (!categoryExists) {
      return {
        ok: false,
        message: "Kategorija nije pronađena.",
      };
    }

    const fallbackCategoryId =
      categories.find((category) => category.active && category.id !== categoryIdToUpdate)?.id ??
      categoryIdToUpdate;

    const updatedAt = new Date().toISOString();

    setCategories((currentCategories) =>
      currentCategories.map((category) =>
        category.id === categoryIdToUpdate
          ? {
              ...category,
              name: normalizedName,
              emoji: values.emoji || "☷",
              updatedAt,
            }
          : category,
      ),
    );

    setItems((currentItems) =>
      currentItems.map((item) => {
        if (values.itemIds.includes(item.id)) {
          return {
            ...item,
            categoryId: categoryIdToUpdate,
            updatedAt,
          };
        }

        if (item.categoryId === categoryIdToUpdate && !values.itemIds.includes(item.id)) {
          return {
            ...item,
            categoryId: fallbackCategoryId,
            updatedAt,
          };
        }

        return item;
      }),
    );

    if (categoryId === categoryIdToUpdate && fallbackCategoryId !== categoryIdToUpdate) {
      setCategoryId(fallbackCategoryId);
    }

    return { ok: true };
  };

  const deleteCategory = (categoryIdToDelete: string): ActionResult => {
    const category = categories.find((currentCategory) => currentCategory.id === categoryIdToDelete);

    if (!category) {
      return {
        ok: false,
        message: "Kategorija nije pronađena.",
      };
    }

    const fallbackCategory = categories.find(
      (currentCategory) => currentCategory.active && currentCategory.id !== categoryIdToDelete,
    );

    if (!fallbackCategory) {
      return {
        ok: false,
        message: "Ne možete obrisati jedinu kategoriju.",
      };
    }

    const updatedAt = new Date().toISOString();

    setCategories((currentCategories) =>
      currentCategories.filter((currentCategory) => currentCategory.id !== categoryIdToDelete),
    );

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.categoryId === categoryIdToDelete
          ? {
              ...item,
              categoryId: fallbackCategory.id,
              updatedAt,
            }
          : item,
      ),
    );

    if (categoryId === categoryIdToDelete) {
      setCategoryId(fallbackCategory.id);
    }

    return { ok: true };
  };

  return {
    items,
    categories: activeCategories,
    filteredItems,
    counters,
    search,
    categoryId,
    status,
    setSearch,
    setCategoryId,
    setStatus,
    getCategoryById,
    createItem,
    updateItem,
    toggleStatus,
    deleteItem,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}