import { useState, useEffect, useCallback } from "react";
import { Report } from "../../entities/apis/mainapi";

interface dropdownOption {
  name: string;
  id: number | string;
}

interface FilterField {
  key: string;
  label: string;
  className?: string;
  parentKey?: string | null;
  type: "dropdown" | "input" | "date";
}

interface FilterFormProps {
  config: FilterField[];
  filters: Record<string, any>;
  setFilters: (filters: Record<string, any>) => void;
  transactionStatusOptions?: { id: number | string; name: string }[];
}

/* 🔹 Reusable Dropdown Component */
const Dropdown = ({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: string;
  value: any;
  onChange: (val: number | string) => void;
  options: dropdownOption[];
  disabled?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <select
      className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      <option value="">Select {label}</option>
      {options.map((opt) => (
        <option key={opt.id} value={opt.id}>
          {opt.name}
        </option>
      ))}
    </select>
  </div>
);

export default function FilterForm({
  config,
  filters,
  setFilters,
  transactionStatusOptions,
}: FilterFormProps) {
  const [optionsMap, setOptionsMap] = useState<Record<string, dropdownOption[]>>({});

  // 🔸 Fetch dropdown data only for dynamic "level" dropdowns
  const fetchDropdownData = useCallback(
    async (field: FilterField) => {
      if (field.key.toLowerCase() === "status") {
        setOptionsMap((prev) => ({
          ...prev,
          [field.key]: transactionStatusOptions || [],
        }));
        return;
      }

      if (field.key.toLowerCase().startsWith("level")) {
        const parentValue = field.parentKey ? filters[field.parentKey] : 0;

        if (field.parentKey && !parentValue) {
          setOptionsMap((prev) => ({ ...prev, [field.key]: [] }));
          return;
        }

        const match = field.key.match(/level(\d+)/i);
        const treeLevel = match ? Number(match[1]) : 0;

        try {
          const res = await Report.getDropdownData(treeLevel, Number(parentValue) || 0);
          const mapped = (res || []).map((r: any) => ({
            id: r.id ?? r.Value ?? r.value,
            name: r.name ?? r.Name ?? r.label,
          }));
          setOptionsMap((prev) => ({ ...prev, [field.key]: mapped }));
        } catch (err) {
          setOptionsMap((prev) => ({ ...prev, [field.key]: [] }));
        }
      }
    },
    [filters, transactionStatusOptions]
  );

  // 🔹 Only re-fetch when necessary (level dropdowns)
  useEffect(() => {
    config.forEach((field) => {
      if (field.type === "dropdown") {
        if (field.key.toLowerCase() === "status") {
          // Static: load once
          if (!optionsMap["status"]) {
            setOptionsMap((prev) => ({
              ...prev,
              [field.key]: transactionStatusOptions || [],
            }));
          }
        } else if (
          field.key.toLowerCase().startsWith("level") &&
          (!optionsMap[field.key] ||
            (field.parentKey && filters[field.parentKey]))
        ) {
          fetchDropdownData(field);
        }
      }
    });
  }, [config, filters, fetchDropdownData, transactionStatusOptions]);

  // 🔸 Handler (memoized)
  const handleInputChange = useCallback(
    (key: string, value: any) => {
      setFilters({ ...filters, [key]: value });
    },
    [filters, setFilters]
  );

  // 🔹 Render UI
  return (
    <>
      {config.map((field) => {
        if (field.type === "dropdown") {
          const opts = optionsMap[field.key] || [];
          const disabled = !!field.parentKey && !filters[field.parentKey];

          return (
            <Dropdown
              key={field.key}
              label={field.label}
              value={filters[field.key] ?? ""}
              onChange={(val) => handleInputChange(field.key, val)}
              options={opts}
              disabled={disabled}
            />
          );
        }

        if (field.type === "input") {
          return (
            <div key={field.key}>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                {field.label}
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
                value={filters[field.key] || ""}
                onChange={(e) => handleInputChange(field.key, e.target.value)}
                placeholder={`Enter ${field.label}`}
              />
            </div>
          );
        }

        return null;
      })}
    </>
  );
}
