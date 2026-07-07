import { useEffect, useMemo, useState } from "react";
import type {
  MenuCategory,
  MenuItem,
  MenuItemFormErrors,
  MenuItemFormValues,
  MenuOption,
  MenuOptionGroup,
} from "../../../../entities/menu/menu.types";
import { ImageUploadField } from "../../../../shared/forms/ImageUploadField";
import { GlassDropdown } from "../../../../shared/forms/GlassDropdown";
import { GlassNumberInput } from "../../../../shared/forms/GlassNumberInput";
import { ModalTextField } from "../../../../shared/forms/ModalTextField";
import { AppModal } from "../../../../shared/modals/AppModal";
import { ModalActions } from "../../../../shared/modals/ModalActions";
import { PreviewDivider } from "../../../../shared/ui/PreviewDivider";
import { MenuItemOptionsEditor } from "./MenuItemOptionsEditor";
import { MenuItemPreviewCard } from "./MenuItemPreviewCard";

type MenuItemFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  item: MenuItem | null;
  categories: MenuCategory[];
  initialCategoryId?: string;
  onClose: () => void;
  onSubmit: (values: MenuItemFormValues) => void;
};

const maxImageSize = 3 * 1024 * 1024;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

function createLocalId(prefix: string) {
  const value =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${prefix}-${value}`;
}

function isHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function isImageDataUrl(value: string) {
  return /^data:image\/(jpeg|png|webp);base64,/.test(value);
}

function getInitialCategoryId(categories: MenuCategory[], initialCategoryId?: string) {
  if (initialCategoryId && categories.some((category) => category.id === initialCategoryId)) {
    return initialCategoryId;
  }

  return categories[0]?.id ?? "";
}

function createEmptyValues(categories: MenuCategory[], initialCategoryId?: string): MenuItemFormValues {
  return {
    name: "",
    description: "",
    composition: "",
    price: 200,
    categoryId: getInitialCategoryId(categories, initialCategoryId),
    imageUrl: "",
    optionGroups: [],
  };
}

function createValuesFromItem(item: MenuItem): MenuItemFormValues {
  return {
    name: item.name,
    description: item.description,
    composition: item.composition,
    price: item.price,
    categoryId: item.categoryId,
    imageUrl: item.imageUrl,
    optionGroups: item.optionGroups.map((group) => ({
      ...group,
      options: group.options.map((option) => ({ ...option })),
    })),
  };
}

function readImageFile(file: File, onSuccess: (value: string) => void, onError: (message: string) => void) {
  if (!allowedImageTypes.includes(file.type)) {
    onError("Dozvoljeni formati su JPEG, PNG i WEBP.");
    return;
  }

  if (file.size > maxImageSize) {
    onError("Slika ne sme biti veća od 3MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    if (typeof reader.result === "string") {
      onSuccess(reader.result);
    }
  };

  reader.readAsDataURL(file);
}

export function MenuItemFormModal({
  open,
  mode,
  item,
  categories,
  initialCategoryId,
  onClose,
  onSubmit,
}: MenuItemFormModalProps) {
  const [values, setValues] = useState<MenuItemFormValues>(() =>
    item ? createValuesFromItem(item) : createEmptyValues(categories, initialCategoryId),
  );
  const [errors, setErrors] = useState<MenuItemFormErrors>({});

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === values.categoryId),
    [categories, values.categoryId],
  );

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        label: category.name,
        value: category.id,
        icon: category.emoji,
      })),
    [categories],
  );

  const previewName = values.name.trim() || "Nova stavka";
  const previewDescription = values.description.trim();
  const previewImage = values.imageUrl.trim();
  const previewIcon = mode === "create" ? "🍽" : "☕";

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(item ? createValuesFromItem(item) : createEmptyValues(categories, initialCategoryId));
    setErrors({});
  }, [open, item, categories, initialCategoryId]);

  const setField = <K extends keyof MenuItemFormValues>(field: K, value: MenuItemFormValues[K]) => {
    setValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
    }));
  };

  const validate = () => {
    const nextErrors: MenuItemFormErrors = {};
    const imageUrl = values.imageUrl.trim();

    if (!values.name.trim()) {
      nextErrors.name = "Naziv stavke je obavezno polje.";
    }

    if (!values.categoryId.trim()) {
      nextErrors.categoryId = "Kategorija je obavezno polje.";
    }

    if (!Number.isFinite(values.price) || values.price <= 0) {
      nextErrors.price = "Cena mora biti veća od 0.";
    }

    if (imageUrl.length > 0 && !isHttpsUrl(imageUrl) && !isImageDataUrl(imageUrl)) {
      nextErrors.imageUrl = "Slika mora biti validan HTTPS URL ili uploadovana slika.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const submit = () => {
    if (!validate()) {
      return;
    }

    onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      composition: values.composition.trim(),
      imageUrl: values.imageUrl.trim(),
      price: Number(values.price),
      optionGroups: values.optionGroups
        .map((group) => ({
          ...group,
          name: group.name.trim(),
          options: group.options
            .map((option) => ({
              ...option,
              name: option.name.trim(),
              priceDelta: Number(option.priceDelta),
            }))
            .filter((option) => option.name.length > 0),
        }))
        .filter((group) => group.name.length > 0),
    });

    onClose();
  };

  const handleFileSelected = (file: File) => {
    readImageFile(
      file,
      (imageUrl) => setField("imageUrl", imageUrl),
      (message) =>
        setErrors((currentErrors) => ({
          ...currentErrors,
          imageUrl: message,
        })),
    );
  };

  const addOptionGroup = () => {
    const group: MenuOptionGroup = {
      id: createLocalId("option-group"),
      name: "",
      options: [
        {
          id: createLocalId("option"),
          name: "",
          priceDelta: 0,
        },
      ],
    };

    setField("optionGroups", [...values.optionGroups, group]);
  };

  const removeOptionGroup = (groupId: string) => {
    setField(
      "optionGroups",
      values.optionGroups.filter((group) => group.id !== groupId),
    );
  };

  const updateOptionGroupName = (groupId: string, name: string) => {
    setField(
      "optionGroups",
      values.optionGroups.map((group) => (group.id === groupId ? { ...group, name } : group)),
    );
  };

  const addOption = (groupId: string) => {
    const option: MenuOption = {
      id: createLocalId("option"),
      name: "",
      priceDelta: 0,
    };

    setField(
      "optionGroups",
      values.optionGroups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              options: [...group.options, option],
            }
          : group,
      ),
    );
  };

  const removeOption = (groupId: string, optionId: string) => {
    setField(
      "optionGroups",
      values.optionGroups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              options: group.options.filter((option) => option.id !== optionId),
            }
          : group,
      ),
    );
  };

  const updateOption = <K extends keyof MenuOption>(
    groupId: string,
    optionId: string,
    field: K,
    value: MenuOption[K],
  ) => {
    setField(
      "optionGroups",
      values.optionGroups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              options: group.options.map((option) =>
                option.id === optionId
                  ? {
                      ...option,
                      [field]: value,
                    }
                  : option,
              ),
            }
          : group,
      ),
    );
  };

  return (
    <AppModal
      open={open}
      title={mode === "create" ? "Dodaj novu stavku" : "Izmeni stavku"}
      subtitle={mode === "create" ? "Unesite informacije o novoj stavci menija" : "Pregled i izmena informacija o stavci menija"}
      onClose={onClose}
      footer={
        <ModalActions
          confirmLabel={mode === "create" ? "Dodaj stavku" : "Sačuvaj izmene"}
          onCancel={onClose}
          onConfirm={submit}
        />
      }
    >
      <ImageUploadField
        imageUrl={previewImage}
        alt={previewName}
        fallback={previewIcon}
        error={errors.imageUrl}
        onFileSelected={handleFileSelected}
      />

      <ModalTextField
        label="Naziv stavke"
        required
        value={values.name}
        error={errors.name}
        placeholder="npr. Espresso"
        onChange={(name) => setField("name", name)}
      />

      <ModalTextField
        label="Opis (opciono)"
        multiline
        rows={2}
        value={values.description}
        placeholder="Kratak opis stavke..."
        onChange={(description) => setField("description", description)}
      />

      <div className="modal-field">
        <label>
          Kategorija <span className="required-mark">*</span>
        </label>

        <GlassDropdown
          value={values.categoryId}
          options={categoryOptions}
          onChange={(categoryId) => setField("categoryId", categoryId)}
          className="modal-kat-dropdown"
          placeholder="Izaberi kategoriju"
        />

        {errors.categoryId ? <div className="field-error-msg visible">{errors.categoryId}</div> : null}
      </div>

      <ModalTextField
        label="Sastav proizvoda (opciono)"
        multiline
        rows={2}
        value={values.composition}
        placeholder="npr. Arabica kafa, voda..."
        onChange={(composition) => setField("composition", composition)}
      />

      <div className="modal-inner-divider">
        <div className="divider-elegant" />
      </div>

      <MenuItemOptionsEditor
        groups={values.optionGroups}
        onAddGroup={addOptionGroup}
        onRemoveGroup={removeOptionGroup}
        onUpdateGroupName={updateOptionGroupName}
        onAddOption={addOption}
        onRemoveOption={removeOption}
        onUpdateOption={updateOption}
      />

      <div className="modal-inner-divider">
        <div className="divider-elegant" />
      </div>

      <div className="modal-field">
        <label>
          Cena (RSD) <span className="required-mark">*</span>
        </label>

        <GlassNumberInput value={values.price} min={0} step={10} onChange={(price) => setField("price", price)} />
        {errors.price ? <div className="field-error-msg visible">{errors.price}</div> : null}
      </div>

      <PreviewDivider />

      <MenuItemPreviewCard
        imageUrl={previewImage}
        imageAlt={previewName}
        fallbackIcon={previewIcon}
        name={previewName}
        price={values.price}
        categoryName={selectedCategory?.name ?? "Kategorija"}
        description={previewDescription}
      />
    </AppModal>
  );
}
