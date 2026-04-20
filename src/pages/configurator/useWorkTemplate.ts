import { useEffect } from "react";
import type { Work } from "@/lib/supabase";
import type { ConfiguratorState } from "./types";

/**
 * When `workId` is present in the URL, find the matching work in the
 * already-loaded gallery and seed the configurator with its values.
 */
export function useWorkTemplate(
  works: Work[] | undefined,
  workId: string | null,
  setConfig: (updater: (prev: ConfiguratorState) => ConfiguratorState) => void,
  clearParam: () => void,
  onFound: (work: Work) => void,
  onMissing: () => void,
) {
  useEffect(() => {
    if (!workId || !works) return;
    const id = Number.parseInt(workId, 10);
    const work = works.find((w) => w.id === id);
    if (!work) {
      onMissing();
      clearParam();
      return;
    }

    const [widthStr = "300", heightStr = "150"] = (work.dimensions ?? "300x150")
      .split("x")
      .map((d) => d.trim().replace(/\D/g, ""));
    const width = Number.parseInt(widthStr, 10) || 300;
    const height = Number.parseInt(heightStr, 10) || 150;

    setConfig((prev) => ({
      ...prev,
      width,
      height,
      materialId: work.material_id,
      model: work.model_type ?? prev.model,
      ledLighting: work.has_led,
    }));

    onFound(work);
    clearParam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workId, works]);
}
