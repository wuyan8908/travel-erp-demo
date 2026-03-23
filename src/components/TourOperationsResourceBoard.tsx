'use client';

import { useMemo } from 'react';
import {
  DepartureResourceAssignmentMap,
  getDepartureBadgeClass,
  getDepartureDateSpan,
  TourDeparture,
} from '@/lib/tourOperations';
import { Driver, Room, Vehicle } from '@/types';

interface TourOperationsResourceBoardProps {
  departures: TourDeparture[];
  dateColumns: string[];
  drivers: Driver[];
  vehicles: Vehicle[];
  rooms: Room[];
  assignments: DepartureResourceAssignmentMap;
  selectedDepartureId?: string | null;
  onSelectDeparture?: (departure: TourDeparture) => void;
}

type ResourceKind = 'driver' | 'vehicle' | 'room';

interface ResourceRow {
  id: string;
  label: string;
  subtitle: string;
  kind: ResourceKind;
}

const sections = (
  drivers: Driver[],
  vehicles: Vehicle[],
  rooms: Room[]
): Array<{ key: string; title: string; rows: ResourceRow[] }> => [
  {
    key: 'drivers',
    title: '司机',
    rows: drivers.map((driver) => ({
      id: driver.id,
      label: driver.name,
      subtitle: driver.available ? '可用' : '不可用',
      kind: 'driver',
    })),
  },
  {
    key: 'vehicles',
    title: '车辆',
    rows: vehicles.map((vehicle) => ({
      id: vehicle.id,
      label: `${vehicle.make} ${vehicle.model}`,
      subtitle: `${vehicle.capacity}座 · ${vehicle.licensePlate}`,
      kind: 'vehicle',
    })),
  },
  {
    key: 'rooms',
    title: '房间',
    rows: rooms.map((room) => ({
      id: room.id,
      label: room.name,
      subtitle: `${room.type} · ${room.capacity}人`,
      kind: 'room',
    })),
  },
];

export default function TourOperationsResourceBoard({
  departures,
  dateColumns,
  drivers,
  vehicles,
  rooms,
  assignments,
  selectedDepartureId,
  onSelectDeparture,
}: TourOperationsResourceBoardProps) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-resource-board] render:start', {
      departures: departures.length,
      dates: dateColumns.length,
      drivers: drivers.length,
      vehicles: vehicles.length,
      rooms: rooms.length,
    });
  }

  const cellMap = useMemo(() => {
    const map = new Map<string, TourDeparture[]>();

    departures.forEach((departure) => {
      const assignment = assignments[departure.assignmentKey];
      if (!assignment) return;

      getDepartureDateSpan(departure).forEach((date) => {
        const resourceKeys: string[] = [];
        if (assignment.driverId) resourceKeys.push(`driver:${assignment.driverId}:${date}`);
        if (assignment.vehicleId) resourceKeys.push(`vehicle:${assignment.vehicleId}:${date}`);
        assignment.roomIds.forEach((roomId) => resourceKeys.push(`room:${roomId}:${date}`));

        resourceKeys.forEach((key) => {
          map.set(key, [...(map.get(key) || []), departure]);
        });
      });
    });

    return map;
  }, [assignments, departures]);
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-resource-board] render:cellMap', cellMap.size);
  }

  const resourceSections = useMemo(
    () =>
      sections(drivers, vehicles, rooms).map((section) => ({
        ...section,
        rows: section.rows.filter((row) =>
          dateColumns.some((date) => (cellMap.get(`${row.kind}:${row.id}:${date}`) || []).length > 0)
        ),
      })),
    [cellMap, dateColumns, drivers, vehicles, rooms]
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">资源排班表</h2>
          <p className="mt-1 text-sm text-gray-600">
            横向按日期看司机、车辆、房间占用，风格尽量贴近你现在线下排班表。
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1200px]">
          <div
            className="grid border-b border-gray-200 bg-gray-50"
            style={{ gridTemplateColumns: `220px repeat(${dateColumns.length}, minmax(92px, 1fr))` }}
          >
            <div className="border-r border-gray-200 px-4 py-3 text-sm font-semibold text-gray-900">资源</div>
            {dateColumns.map((date) => (
              <div key={date} className="border-r border-gray-200 px-2 py-3 text-center text-xs font-semibold text-gray-600 last:border-r-0">
                {date}
              </div>
            ))}
          </div>

          {resourceSections.map((section) => (
            <div key={section.key} className="border-b border-gray-200 last:border-b-0">
              <div className="border-b border-gray-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                {section.title}
              </div>

              {section.rows.length > 0 ? (
                section.rows.map((row) => (
                  <div
                    key={`${section.key}:${row.id}`}
                    className="grid border-b border-gray-100 last:border-b-0"
                    style={{ gridTemplateColumns: `220px repeat(${dateColumns.length}, minmax(92px, 1fr))` }}
                  >
                    <div className="border-r border-gray-200 px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{row.label}</div>
                      <div className="text-xs text-gray-500">{row.subtitle}</div>
                    </div>

                    {dateColumns.map((date) => {
                      const cellDepartures = cellMap.get(`${row.kind}:${row.id}:${date}`) || [];

                      return (
                        <div
                          key={`${row.id}:${date}`}
                          className="min-h-[68px] border-r border-gray-100 bg-white p-2 last:border-r-0"
                        >
                          <div className="space-y-1">
                            {cellDepartures.map((departure) => (
                              <button
                                key={`${row.id}:${date}:${departure.departureId}`}
                                onClick={() => onSelectDeparture?.(departure)}
                                className={`w-full rounded border px-2 py-1 text-left text-[11px] font-medium ${getDepartureBadgeClass(departure)} ${
                                  selectedDepartureId === departure.departureId ? 'ring-2 ring-black/40' : ''
                                }`}
                              >
                                <div>{departure.label}</div>
                                <div>{departure.totalPax}人</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              ) : (
                <div className="px-4 py-6 text-sm text-gray-500">暂无可用{section.title}数据。</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
