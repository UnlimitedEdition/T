import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye } from "lucide-react";
import type { Material } from "@/lib/supabase";
import type { ConfiguratorState } from "./types";

interface PreviewPanelProps {
  config: ConfiguratorState;
  materials: Material[];
}

export default function PreviewPanel({ config, materials }: PreviewPanelProps) {
  const material = materials.find((m) => m.id === config.materialId);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Eye className="w-5 h-5 mr-2" aria-hidden="true" />
          Live pregled
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center min-h-[400px] p-4">
          <SvgPreview config={config} />
        </div>

        <div className="mt-6 space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Dimenzije:</span>
            <span>
              {config.width}mm × {config.height}mm
            </span>
          </div>
          <div className="flex justify-between">
            <span>Površina:</span>
            <span>
              {((config.width * config.height) / 1_000_000).toFixed(4)} m²
            </span>
          </div>
          <div className="flex justify-between">
            <span>Materijal:</span>
            <span>{material?.name ?? "—"}</span>
          </div>
          {config.ledLighting && (
            <div className="flex justify-between text-accent">
              <span>LED osvetljenje:</span>
              <span>Aktivno</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SvgPreview({ config }: { config: ConfiguratorState }) {
  const svgWidth = Math.min(400, config.width * 0.8);
  const svgHeight = (config.height / config.width) * svgWidth;

  return (
    <div className="relative">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${config.width} ${config.height}`}
        className="border-2 border-dashed border-border rounded-lg bg-muted"
        role="img"
        aria-label={`Preview table ${config.width} sa ${config.height} milimetara`}
      >
        <rect
          x="10"
          y="10"
          width={config.width - 20}
          height={config.height - 20}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          rx="8"
        />
        <text
          x={config.width / 2}
          y={config.height / 2 - 10}
          textAnchor="middle"
          fontSize="24"
          fill="hsl(var(--primary))"
          fontWeight="bold"
        >
          PRIMER TEKSTA
        </text>
        <text
          x={config.width / 2}
          y={config.height / 2 + 20}
          textAnchor="middle"
          fontSize="14"
          fill="hsl(var(--muted-foreground))"
        >
          {config.width}mm × {config.height}mm
        </text>
        {config.ledLighting && (
          <>
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <rect
              x="10"
              y="10"
              width={config.width - 20}
              height={config.height - 20}
              fill="none"
              stroke="hsl(var(--accent))"
              strokeWidth="3"
              rx="8"
              filter="url(#glow)"
              opacity="0.8"
            />
          </>
        )}
      </svg>
      {config.ledLighting && (
        <div className="absolute inset-0 bg-accent/10 rounded-lg blur-sm pointer-events-none" />
      )}
    </div>
  );
}
