// import { format } from "date-fns";

 const controller  = new AbortController();
 const signal = controller.signal; 

/**
 * Generic API Response Wrapper
 */
export interface ApiResponse<T> {
  statusCode?: number;
  data: T;
  message?: string;
  details?: string;
  status?: boolean;
}

/**
 * ------------------ AUTH ------------------
 */
export namespace Auth {
  export interface LoginRequest {
    username: string;
    password: string;
  }

  export interface LoginData {
    token: string;
  }

  export type LoginResponse = ApiResponse<LoginData>;
}

/**
 * ------------------ DASHBOARD ------------------
 */
export namespace Dashboard {
  export interface BaseRequest {
    SelectedDistributorId: number;
    PeriodType: string;
  }
  export type DashboardDataResponse = ApiResponse<any>;
}

/**
 * ------------------ REPORT ------------------
 */
export namespace Report {
  export interface reportsparams {
    ClientID?: number;
    ClientTypeID: number;
    LoginID: number;
    CurrentLogin: number;
    FromDate: string;
    ToDate: string;
    DistributorId?: number;
    Status?: string;
    transactionID?: number;

  }

  export type ActivationLedgerResponse = ApiResponse<any[]>;

  // ✅ MAIN API — Get Report
  export const getReport = async (
    baseUrl: string,
    params?: reportsparams
  ): Promise<any[]> => {
    try {
     
      const queryString = new URLSearchParams(params as any).toString();
    
      const res = await fetch(
        `${import.meta.env.VITE_BASE_URL}/ENKReportsAPI/api/Reports/${baseUrl}?${queryString}`,{ signal }
      );
      const data = await res.json();
       if (!data) return [];

      if (data.data && typeof data.data === "string") {
      try {
        const parsed = JSON.parse(data.data);
        return Array.isArray(parsed) ? parsed : parsed || [];
      } catch (err) {
        return Array.isArray(data.data) ? data.data : [];
      }
    }
    if (data.data && Array.isArray(data.data)) return data.data;
    if (data.Table && Array.isArray(data.Table)) return data.Table;

    if (Array.isArray(data)) return data;

    return [];
  } catch (err) {
    console.error("❌ Report API Error:", err);
    return [];
  }
  }
  // ✅ SINGLE GENERIC DROPDOWN FETCH FUNCTION
  export const getDropdownData = async (treeLevel:number,distributorID:number) => {
         try {

            const response = await fetch(
                `${import.meta.env.VITE_BASE_URL}/ENKReportsAPI/api/LevelDistributor/GETLevelDistributor?treeLevel=${treeLevel}&distributorID=${distributorID}`
            );
            const data = await response.json();
            return data.Table ;
        } catch (err) {
            // console.error("Error fetching level", treeLevel, err);
            return [];
        }
  };
}

/**
 * ------------------ EMIDA ------------------
 */
export namespace Emida {
  export interface PlansRequest {
    networkid: number;
  }

  export type Plan = {
    id: number;
    name: string;
    price: number;
  };

  export type PlanResponse = ApiResponse<Plan[]>;

  export interface RechargeRequest {
    mobileNumber: string;
    planId: number;
    networkId?: number;
  }

  export type RechargeResponse = ApiResponse<{
    transactionId: string;
    amount: number;
  }>;
} 
