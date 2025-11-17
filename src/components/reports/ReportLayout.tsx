import { useState, useCallback, useMemo, useEffect } from "react";
import { Report } from "../../entities/apis/mainapi";
import FilterForm from "../dropdown/FilterForm";
import DatePickerInput from "../utils/DatePickerInput";
import ReportTable from "../table/ReportTable";
import GetReportButton from "../buttons/GetReportButton";
import ExportButton from "../buttons/ExportButton";

export interface Order {
  [key: string]: any;
}

export default function ReportLayout({
  title,
  baseURL,
}: {
  title: string;
  baseURL: string;
}) {
  // ---------- Base Filter Config ----------
  const baseFilterConfig = useMemo(
    () => [
      { key: "level1", label: "Level 1", parentKey: null, type: "dropdown" as const },
      { key: "level2", label: "Level 2", parentKey: "level1", type: "dropdown" as const },
      { key: "level3", label: "Level 3", parentKey: "level2", type: "dropdown" as const },
      { key: "level4", label: "Level 4", parentKey: "level3", type: "dropdown" as const },
    ],
    []
  );

  const [filterConfig, setFilterConfig] = useState<any[]>(baseFilterConfig);

  // Update filter config based on title (only once per title)
  useEffect(() => {
    if (!title) {
      setFilterConfig(baseFilterConfig);
      return;
    }

    if (title.toLowerCase().includes("boom activation")) {
      setFilterConfig([
        ...baseFilterConfig,
        { key: "status", label: "Transaction Status", type: "dropdown" as const },
        { key: "transactionID", label: "Transaction ID", type: "input" as const },
      ]);
    } else {
      setFilterConfig(baseFilterConfig);
    }
  }, [title, baseFilterConfig]);

  // ---------- Filters ----------
  const [filters, setFilters] = useState({
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0,
    status: "",
    transactionID: "",
  });

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const [from, setFrom] = useState<Date>(yesterday);
  const [to, setTo] = useState<Date>(today);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [reportData, setReportData] = useState<Order[]>([]);
  const [columns, setColumns] = useState<any[]>([]);

  const selectedClientID =
    filters.level4 || filters.level3 || filters.level2 || filters.level1 || 1;
  const selectedClientTypeID =
    filters.level4 || filters.level3 || filters.level2 || filters.level1 || 1;

  // ---------- Static Dropdown Data (Memoized) ----------
  const transactionStatusOptions = useMemo(
    () => [
      { id: 0, name: "Total" },
      { id: 15, name: "Success" },
      { id: 17, name: "Pending" },
      { id: 16, name: "Fail" },
    ],
    []
  );

  // ---------- Handle Filter Change ----------
  const handleFilterChange = useCallback((newFilters: Record<string, any>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // ---------- Fetch Report ----------
  const fetchReportData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Report.reportsparams = {
        ClientID: Number(selectedClientID) || 0,
        DistributorId: Number(selectedClientTypeID) || 0,
        ClientTypeID: 1,
        LoginID: 1,
        CurrentLogin: 1,
        FromDate: from.toISOString().split("T")[0],
        ToDate: to.toISOString().split("T")[0],
      };

      if (title.toLowerCase().includes("boom activation")) {
        (params as any).TransactionStatus = filters.status || 0;
        (params as any).TXNID = filters.transactionID || 0;
      }

      const data = await Report.getReport(baseURL, params);

      if (Array.isArray(data) && data.length > 0) {
        setReportData(data);
        const dynamicColumns = Object.keys(data[0]).map((key) => ({
          name: key.replace(/([A-Z])/g, " $1").trim(),
          selector: (row: Order) => row[key],
          sortable: true,
          width: "150px",
          wrap: true,
        }));
        setColumns(dynamicColumns);
      } else {
        setReportData([]);
        setColumns([]);
      }
    } catch (error) {
      console.error("❌ Report fetch error:", error);
      setReportData([]);
      setColumns([]);
    } finally {
      setIsLoading(false);
    }
  }, [from, to, filters, baseURL, title, selectedClientID, selectedClientTypeID]);

  // ---------- Filtered Data ----------
  const filteredData = useMemo(
    () =>
      reportData.filter((order) =>
        Object.values(order)
          .join(" ")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      ),
    [reportData, searchTerm]
  );

  // Reset filters when title changes
  useEffect(() => {
    setFilters({
      level1: 0,
      level2: 0,
      level3: 0,
      level4: 0,
      status: "",
      transactionID: "",
    });
    setReportData([]);
  }, [title]);

  // ---------- UI ----------
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-900 dark:text-gray-100">
      <div className="panel_head flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-[#d2344a] tracking-wide">
          {title ? `${title} Report` : "Report"}
        </h2>
        <h3>Total: {filteredData.length}</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end mb-4">
        <FilterForm
          config={filterConfig}
          filters={filters}
          setFilters={handleFilterChange}
          transactionStatusOptions={transactionStatusOptions}
        />
        <DatePickerInput label="From Date" value={from} onChange={(d) => d && setFrom(d)} />
        <DatePickerInput label="To Date" value={to} onChange={(d) => d && setTo(d)} />
        <div className="flex justify-end gap-2">
          <GetReportButton onClick={fetchReportData} loading={isLoading} />
          <ExportButton data={filteredData} fileName={`${title}_Report`} />
        </div>
      </div>

      <ReportTable
        data={filteredData}
        columns={columns}
        isLoading={isLoading}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />
    </div>
  );
}
