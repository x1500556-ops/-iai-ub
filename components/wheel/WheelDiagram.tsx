import React from "react";
import type { ModuleSpoke, PluginModuleManifest } from "../../lib/wheelCatalog";

interface WheelDiagramProps {
  modules: PluginModuleManifest[];
  activeSpoke: ModuleSpoke | "All";
  onSelectSpoke: (spoke: ModuleSpoke | "All") => void;
}

const SPOKE_NODES: Array<{
  spoke: ModuleSpoke;
  label: string;
  angleDeg: number;
}> = [
  { spoke: "Build", label: "Build", angleDeg: -90 },
  { spoke: "Intelligence", label: "Intelligence", angleDeg: -30 },
  { spoke: "Business", label: "Business", angleDeg: 30 },
  { spoke: "Creative", label: "Creative", angleDeg: 90 },
  { spoke: "Cost & Commerce", label: "Cost & Commerce", angleDeg: 150 },
  { spoke: "Automation", label: "Automation", angleDeg: 210 },
];

export function WheelDiagram({ modules, activeSpoke, onSelectSpoke }: WheelDiagramProps) {
  const cx = 220;
  const cy = 190;
  const spokeRadius = 132;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">XKSH808 Plugin Wheel</h2>
          <p className="text-xs text-slate-500">
            Select a spoke to inspect its modules, risk tier, and verification status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectSpoke("All")}
          className={`rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
            activeSpoke === "All"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Show All
        </button>
      </div>

      <div className="mt-3 flex justify-center">
        <svg
          viewBox="0 0 440 380"
          className="h-auto w-full max-w-[420px]"
          role="img"
          aria-label="Hub and spoke plugin wheel diagram around the frozen XKSH808 and RSIS808 spine"
        >
          {/* Verification outer ring */}
          <circle
            cx={cx}
            cy={cy}
            r={164}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={cx}
            y={18}
            textAnchor="middle"
            className="fill-slate-500 text-[10px] font-mono"
          >
            VERIFICATION RING · GOLDFISH · BOOMERANG · FILES
          </text>

          {/* Spoke connectors */}
          {SPOKE_NODES.map((node) => {
            const rad = (node.angleDeg * Math.PI) / 180;
            const x = cx + Math.cos(rad) * spokeRadius;
            const y = cy + Math.sin(rad) * spokeRadius;
            const isSelected = activeSpoke === node.spoke;
            return (
              <line
                key={`line-${node.spoke}`}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke={isSelected ? "#0F172A" : "#CBD5E1"}
                strokeWidth={isSelected ? "2" : "1.25"}
              />
            );
          })}

          {/* Inner Governance Ring (RSIS808 + Pinchy) */}
          <circle
            cx={cx}
            cy={cy}
            r={68}
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="1.25"
          />
          <text
            x={cx}
            y={cy - 44}
            textAnchor="middle"
            className="fill-slate-600 text-[9px] font-semibold tracking-wider"
          >
            PINCHY OPERATOR
          </text>
          <text
            x={cx}
            y={cy + 52}
            textAnchor="middle"
            className="fill-slate-700 text-[9px] font-semibold tracking-wider"
          >
            RSIS808 GATE
          </text>

          {/* Frozen Core Hub */}
          <circle cx={cx} cy={cy} r={34} fill="#0F172A" />
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            className="fill-white text-[10px] font-bold"
          >
            XKSH808
          </text>
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            className="fill-slate-300 text-[8px] font-mono"
          >
            HI AI 808
          </text>

          {/* Outer 6 Spoke Buttons */}
          {SPOKE_NODES.map((node) => {
            const rad = (node.angleDeg * Math.PI) / 180;
            const x = cx + Math.cos(rad) * spokeRadius;
            const y = cy + Math.sin(rad) * spokeRadius;
            const spokeMods = modules.filter((m) => m.spoke === node.spoke);
            const workingCount = spokeMods.filter((m) => m.status === "working").length;
            const isSelected = activeSpoke === node.spoke;

            return (
              <g
                key={node.spoke}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectSpoke(isSelected ? "All" : node.spoke)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Filter ${node.label} spoke (${spokeMods.length} modules)`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectSpoke(isSelected ? "All" : node.spoke);
                  }
                }}
              >
                <rect
                  x={-54}
                  y={-21}
                  width={108}
                  height={42}
                  rx={8}
                  fill={isSelected ? "#0F172A" : "#FFFFFF"}
                  stroke={isSelected ? "#0F172A" : "#CBD5E1"}
                  strokeWidth="1.25"
                />
                <text
                  x={0}
                  y={-3}
                  textAnchor="middle"
                  className={`text-[11px] font-semibold ${
                    isSelected ? "fill-white" : "fill-slate-900"
                  }`}
                >
                  {node.label}
                </text>
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  className={`text-[9px] font-mono ${
                    isSelected ? "fill-slate-300" : "fill-slate-500"
                  }`}
                >
                  {workingCount}/{spokeMods.length} verified
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-600">
          Verification Ring: Goldfish · Boomerang · AI Psychiatry · Files
        </span>
        <button
          type="button"
          onClick={() =>
            onSelectSpoke(activeSpoke === "Verification" ? "All" : "Verification")
          }
          className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
            activeSpoke === "Verification"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          Inspect Verification Ring
        </button>
      </div>
    </div>
  );
}
