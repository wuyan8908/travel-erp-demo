'use client';

import { useEffect, useMemo, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Group, Product } from '@/types';
import { AlertTriangle, CalendarDays, Route, Users } from 'lucide-react';
import { getMockGroupsForTourOperations } from '@/lib/mockGraphql';
import { isMockModeEnabled } from '@/lib/apollo-client';

type PackageFilter = 'all' | '5' | '7';
type TourCode =
  | 'PINK_LAKE_3D'
  | 'PINK_LAKE_2D'
  | 'WAVE_ROCK_1D'
  | 'MAHE_1D'
  | 'ROTTNEST_1D'
  | 'CUSTOM';

interface SegmentDeparture {
  id: string;
  date: string;
  label: string;
  code: TourCode;
  durationDays: number;
  totalPax: number;
  groupCount: number;
  isException: boolean;
  reasons: string[];
  groups: Array<{
    id: string;
    name: string;
    paxCount: number;
  }>;
}

const MIN_PAX = 4;

const addDays = (dateString: string, days: number) => {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const weekday = (dateString: string) => new Date(`${dateString}T00:00:00`).getDay();

const codeMeta: Record<TourCode, { label: string; weekdays: number[] | null; className: string }> = {
  PINK_LAKE_3D: {
    label: '粉红湖3日',
    weekdays: [0, 5],
    className: 'border-yellow-500 bg-yellow-300 text-gray-900',
  },
  PINK_LAKE_2D: {
    label: '粉红湖2日',
    weekdays: [3],
    className: 'border-pink-500 bg-pink-300 text-gray-900',
  },
  WAVE_ROCK_1D: {
    label: '波浪岩',
    weekdays: [5],
    className: 'border-sky-600 bg-sky-400 text-white',
  },
  MAHE_1D: {
    label: '马河',
    weekdays: [6],
    className: 'border-orange-500 bg-orange-300 text-gray-900',
  },
  ROTTNEST_1D: {
    label: '罗特尼斯岛',
    weekdays: null,
    className: 'border-emerald-600 bg-emerald-400 text-white',
  },
  CUSTOM: {
    label: '自定义团',
    weekdays: null,
    className: 'border-slate-500 bg-slate-300 text-slate-900',
  },
};

const normalizeTourCode = (name: string, duration: number): TourCode => {
  const normalized = name.trim().toLowerCase();

  if ((normalized.includes('粉') || normalized.includes('pink')) && normalized.includes('3')) return 'PINK_LAKE_3D';
  if ((normalized.includes('粉') || normalized.includes('pink')) && normalized.includes('2')) return 'PINK_LAKE_2D';
  if (normalized.includes('波浪') || normalized.includes('wave')) return 'WAVE_ROCK_1D';
  if (normalized.includes('马河') || normalized.includes('mahe') || normalized.includes('murchison')) return 'MAHE_1D';
  if (normalized.includes('罗岛') || normalized.includes('rottnest')) return 'ROTTNEST_1D';
  if (duration === 3) return 'PINK_LAKE_3D';
  if (duration === 2) return 'PINK_LAKE_2D';
  return 'CUSTOM';
};

const getTours = (product?: Product) => {
  if (!product) return [];
  if (product.type === 'COMBINATION' && product.individualTours?.length) {
    return product.individualTours;
  }
  return [product];
};

const planDepartures = (groups: Group[]) => {
  const buckets = new Map<string, SegmentDeparture>();

  groups.forEach((group) => {
    const tours = getTours(group.product);
    let cursor = addDays(group.startDate.split('T')[0], 1);

    tours.forEach((tour, index) => {
      const code = normalizeTourCode(tour.name, tour.duration);
      const meta = codeMeta[code];
      const date = cursor;
      const key = `${code}:${date}`;
      const violatesWeekday = !!meta.weekdays && !meta.weekdays.includes(weekday(date));
      const reasons = [];

      if (violatesWeekday) reasons.push('固定发团日被打破');

      const existing = buckets.get(key);
      if (existing) {
        existing.totalPax += group.numberOfPeople;
        existing.groupCount += 1;
        existing.groups.push({
          id: group.id,
          name: group.name,
          paxCount: group.numberOfPeople,
        });
        if (violatesWeekday && !existing.reasons.includes('固定发团日被打破')) {
          existing.reasons.push('固定发团日被打破');
        }
      } else {
        buckets.set(key, {
          id: `${group.id}:${tour.id}:${index}`,
          date,
          label: meta.label,
          code,
          durationDays: tour.duration,
          totalPax: group.numberOfPeople,
          groupCount: 1,
          isException: violatesWeekday,
          reasons,
          groups: [
            {
              id: group.id,
              name: group.name,
              paxCount: group.numberOfPeople,
            },
          ],
        });
      }

      cursor = addDays(date, tour.duration);
    });
  });

  const departures = [...buckets.values()]
    .map((departure) => {
      const reasons = [...departure.reasons];
      if (departure.totalPax < MIN_PAX) {
        reasons.push(`人数低于最低成团 ${MIN_PAX} 人`);
      }

      return {
        ...departure,
        isException: reasons.length > 0,
        reasons,
      };
    })
    .sort((a, b) => {
      if (a.date === b.date) return a.label.localeCompare(b.label, 'zh-CN');
      return a.date.localeCompare(b.date);
    });

  const byDay = new Map<string, SegmentDeparture[]>();
  departures.forEach((departure) => {
    byDay.set(departure.date, [...(byDay.get(departure.date) || []), departure]);
  });

  return {
    departures,
    daySummary: [...byDay.entries()].map(([date, items]) => ({
      date,
      departures: items,
    })),
  };
};

export default function TourOperationsPage() {
  const [packageFilter, setPackageFilter] = useState<PackageFilter>('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedDepartureId, setSelectedDepartureId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadGroups = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);

        if (isMockModeEnabled) {
          setGroups(getMockGroupsForTourOperations());
          return;
        }

        const response = await fetch(process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              query GetGroupsForTourOps {
                groups {
                  id
                  name
                  numberOfPeople
                  contactPhone
                  comments
                  startDate
                  endDate
                  productId
                  tourType
                  createdAt
                  updatedAt
                  product {
                    id
                    name
                    type
                    duration
                    price
                    individualTours {
                      id
                      name
                      type
                      duration
                      price
                    }
                  }
                }
              }
            `,
          }),
        });

        const result = await response.json();
        if (cancelled) return;

        if (result.errors?.length) {
          throw new Error(result.errors[0]?.message || 'GraphQL request failed');
        }

        setGroups((result.data?.groups || []) as Group[]);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : 'Unknown error');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadGroups();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      if (!group.product) return false;
      if (packageFilter === 'all') return true;
      return String(group.product.duration) === packageFilter;
    });
  }, [groups, packageFilter]);

  const plan = useMemo(() => planDepartures(filteredGroups), [filteredGroups]);
  const selectedDeparture = useMemo(
    () => plan.departures.find((departure) => departure.id === selectedDepartureId) || null,
    [plan.departures, selectedDepartureId]
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (errorMessage) {
    return (
      <MainLayout>
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <p className="text-red-700">Error loading tour operations: {errorMessage}</p>
        </div>
      </MainLayout>
    );
  }

  const exceptionCount = plan.departures.filter((departure) => departure.isException).length;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">团期排班台</h1>
          <p className="mt-1 max-w-4xl text-gray-600">
            当前先提供稳定版排团视图，确保页面可以快速打开并展示团期结果。后续再把拖拽和更复杂的自动排团策略加回去。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Route className="h-4 w-4" />
              班次数量
            </div>
            <div className="mt-2 text-3xl font-bold text-gray-900">{plan.departures.length}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users className="h-4 w-4" />
              订单数量
            </div>
            <div className="mt-2 text-3xl font-bold text-gray-900">{filteredGroups.length}</div>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertTriangle className="h-4 w-4" />
              异常班次
            </div>
            <div className="mt-2 text-3xl font-bold text-red-700">{exceptionCount}</div>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-sky-700">
              <CalendarDays className="h-4 w-4" />
              日期数
            </div>
            <div className="mt-2 text-3xl font-bold text-sky-800">{plan.daySummary.length}</div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: '全部套餐', value: 'all' },
              { label: '5日团', value: '5' },
              { label: '7日团', value: '7' },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setPackageFilter(item.value as PackageFilter)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  packageFilter === item.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">每日团期总览</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {plan.daySummary.map((day) => (
              <div key={day.date} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="mb-2 text-sm font-semibold text-gray-900">{day.date}</div>
                <div className="space-y-2">
                  {day.departures.map((departure) => (
                    <button
                      key={departure.id}
                      onClick={() => setSelectedDepartureId(departure.id)}
                      className={`block w-full rounded border px-2 py-1 text-left text-sm font-medium ${departure.isException ? 'border-red-700 bg-red-600 text-white' : 'border-gray-300 bg-white text-gray-800'}`}
                    >
                      {departure.label} {departure.totalPax}人
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_380px]">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">班次列表</h2>
            <div className="mt-4 space-y-3">
              {plan.departures.map((departure) => (
                <button
                  key={departure.id}
                  onClick={() => setSelectedDepartureId(departure.id)}
                  className={`w-full rounded-lg border px-4 py-3 text-left ${codeMeta[departure.code].className}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{departure.label}</div>
                      <div className="mt-1 text-sm">
                        {departure.date} · {departure.totalPax}人 · {departure.groupCount}单
                      </div>
                    </div>
                    <div className="text-xs">{departure.durationDays}天</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">班次详情</h2>
            {selectedDeparture ? (
              <div className="mt-4 space-y-4">
                <div className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${codeMeta[selectedDeparture.code].className}`}>
                  {selectedDeparture.label}
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <div className="text-gray-500">日期</div>
                    <div className="mt-1 font-semibold text-gray-900">{selectedDeparture.date}</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <div className="text-gray-500">人数</div>
                    <div className="mt-1 font-semibold text-gray-900">{selectedDeparture.totalPax} 人</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <div className="text-gray-500">订单数</div>
                    <div className="mt-1 font-semibold text-gray-900">{selectedDeparture.groupCount} 单</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <div className="text-gray-500">团天数</div>
                    <div className="mt-1 font-semibold text-gray-900">{selectedDeparture.durationDays} 天</div>
                  </div>
                </div>

                {selectedDeparture.reasons.length > 0 && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {selectedDeparture.reasons.map((reason) => (
                      <div key={reason}>• {reason}</div>
                    ))}
                  </div>
                )}

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-900">关联订单</h3>
                  <div className="space-y-2">
                    {selectedDeparture.groups.map((group) => (
                      <div key={group.id} className="rounded-lg border border-gray-200 p-3">
                        <div className="font-medium text-gray-900">{group.name}</div>
                        <div className="mt-1 text-sm text-gray-600">{group.paxCount} 人</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">点击左侧班次查看详细信息。</p>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
