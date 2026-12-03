import { useState } from "react";
import { toast } from "sonner";
import { applicationsApi } from "../api/endpoints.js";

export function useExportApplications() {
  const [isExporting, setIsExporting] = useState(false);

  const exportApplications = async () => {
    if (isExporting) return;

    setIsExporting(true);
    try {
      const result = await applicationsApi.exportCsv();
      if (result?.empty) {
        toast.info("No applications to export yet.");
        return;
      }
      toast.success("Downloaded. Open the CSV in Google Sheets.");
    } catch (error) {
      toast.error(
        error?.message || "Couldn't download applications. Try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return { exportApplications, isExporting };
}

export default useExportApplications;
