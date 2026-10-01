/**
 * LiveVesselTable — Live AIS vessel state table
 * Displays the current vessel map from useLiveStreamStore, sortable & filterable.
 */
import React, { useMemo, useState } from 'react'
import { Ship, AlertTriangle, ChevronUp, ChevronDown, Navigation } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useLiveStreamStore } from '@/store/useLiveStreamStore'

type SortKey = 'vessel_name' | 'sog_knots' | 'distance_to_nearest_whale_m' | 'is_in_whale_zone'

export default function LiveVesselTable() {
  const { vesselMap } = useLiveStreamStore()
  const [sortKey, setSortKey] = useState<SortKey>('sog_knots')
  const [sortAsc, setSortAsc] = useState(false)
  const [filterZone, setFilterZone] = useState(false)

  const vessels = useMemo(() => {
    let arr = Array.from(vesselMap.values())
    if (filterZone) arr = arr.filter((v) => v.is_in_whale_zone)
    arr.sort((a, b) => {
      const av = a[sortKey] ?? Infinity
      const bv = b[sortKey] ?? Infinity
      return sortAsc
        ? (av as number) > (bv as number) ? 1 : -1
        : (av as number) < (bv as number) ? 1 : -1
    })
    return arr
  }, [vesselMap, sortKey, sortAsc, filterZone])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((v) => !v)
    else { setSortKey(key); setSortAsc(false) }
  }

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      : <ChevronDown className="w-3 h-3 text-slate-300" />

  if (vessels.length === 0) {
    return (
      <div className="p-10 text-center text-slate-400 text-sm">
        <Ship className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p className="font-semibold text-slate-700">No live AIS vessels yet</p>
        <p className="text-xs mt-1">Start the stream to receive AIS position updates.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* Toolbar */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="text-slate-500 font-semibold">
          {vessels.length} vessel{vessels.length !== 1 ? 's' : ''} tracked
          {filterZone && <span className="text-rose-600 ml-1">(Whale Zone only)</span>}
        </span>
        <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
          <input
            type="checkbox"
            checked={filterZone}
            onChange={(e) => setFilterZone(e.target.checked)}
            className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
          />
          <span>Show whale zone only</span>
        </label>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2.5 text-left font-bold text-slate-600 w-36">Vessel</th>
              <th className="px-3 py-2.5 text-left font-bold text-slate-600">Type</th>
              <th className="px-3 py-2.5 text-center font-bold text-slate-600">
                <button onClick={() => toggleSort('sog_knots')} className="flex items-center gap-1 mx-auto hover:text-slate-900">
                  Speed (kts) <SortIcon col="sog_knots" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-center font-bold text-slate-600">COG°</th>
              <th className="px-3 py-2.5 text-center font-bold text-slate-600">
                <button onClick={() => toggleSort('distance_to_nearest_whale_m')} className="flex items-center gap-1 mx-auto hover:text-slate-900">
                  Δ Whale (m) <SortIcon col="distance_to_nearest_whale_m" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-center font-bold text-slate-600">
                <button onClick={() => toggleSort('is_in_whale_zone')} className="flex items-center gap-1 mx-auto hover:text-slate-900">
                  Zone <SortIcon col="is_in_whale_zone" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-bold text-slate-600">Position</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {vessels.map((v) => {
              const speedWarning = v.sog_knots > 10 && v.is_in_whale_zone
              return (
                <tr
                  key={v.mmsi}
                  className={`transition-colors ${
                    v.is_in_whale_zone ? 'bg-rose-50/40 hover:bg-rose-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="px-3 py-2">
                    <div className="font-bold text-slate-900">{v.vessel_name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{v.mmsi}</div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="outline" className="text-[10px]">{v.vessel_type}</Badge>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`font-mono font-bold ${speedWarning ? 'text-rose-600' : 'text-slate-900'}`}>
                      {v.sog_knots.toFixed(1)}
                    </span>
                    {speedWarning && <AlertTriangle className="w-3 h-3 text-rose-500 inline ml-1" />}
                  </td>
                  <td className="px-3 py-2 text-center font-mono text-slate-700">{v.cog_deg.toFixed(0)}°</td>
                  <td className="px-3 py-2 text-center font-mono">
                    {v.distance_to_nearest_whale_m != null ? (
                      <span className={v.distance_to_nearest_whale_m < 1000 ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                        {v.distance_to_nearest_whale_m.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-center">
                    {v.is_in_whale_zone ? (
                      <Badge variant="destructive" className="text-[10px]">IN ZONE</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] text-slate-400">Clear</Badge>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[11px] text-slate-500">
                    {v.lat.toFixed(4)}°N<br />{v.lon.toFixed(4)}°E
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
