import { Group, Product } from '@/types';

export type TourCode =
  | 'PINK_LAKE_3D'
  | 'PINK_LAKE_2D'
  | 'WAVE_ROCK_1D'
  | 'MAHE_1D'
  | 'ROTTNEST_1D'
  | 'CUSTOM';

export interface TourTemplateSegment {
  segmentId: string;
  label: string;
  code: TourCode;
  durationDays: number;
  allowedWeekdays: number[] | null;
  isFlexible: boolean;
  sourceProductId: string;
}

export interface TourOrder {
  group: Group;
  packageProduct: Product;
  packageDays: number;
  paxCount: number;
  itineraryStart: string;
  segments: TourTemplateSegment[];
}

export interface PlannedSegment {
  segmentId: string;
  label: string;
  code: TourCode;
  durationDays: number;
  startDate: string;
  endDateExclusive: string;
  paxCount: number;
  groupId: string;
  groupName: string;
  packageDays: number;
  isWeekdayViolation: boolean;
}

export interface PlannedOrder {
  orderId: string;
  groupName: string;
  paxCount: number;
  packageDays: number;
  segments: PlannedSegment[];
  hasWeekdayViolation: boolean;
}

export interface DepartureAssignment {
  groupId: string;
  groupName: string;
  paxCount: number;
  segmentId: string;
}

export interface TourDeparture {
  departureId: string;
  assignmentKey: string;
  date: string;
  code: TourCode;
  label: string;
  durationDays: number;
  totalPax: number;
  groupCount: number;
  splitLabel: 'A' | 'B' | null;
  assignments: DepartureAssignment[];
  isBelowMinimum: boolean;
  hasWeekdayViolation: boolean;
  isException: boolean;
  exceptionReasons: string[];
}

export interface DepartureResourceAssignment {
  driverId?: string;
  vehicleId?: string;
  roomIds: string[];
  notes?: string;
}

export interface DepartureResourceAssignmentMap {
  [assignmentKey: string]: DepartureResourceAssignment;
}

export interface DaySummaryItem {
  date: string;
  departures: Array<{
    key: string;
    label: string;
    totalPax: number;
    isException: boolean;
  }>;
}

export interface PlanResult {
  orders: PlannedOrder[];
  departures: TourDeparture[];
  daySummary: DaySummaryItem[];
  warnings: string[];
}

export interface LockedSegmentMap {
  [key: string]: string;
}

interface CandidatePlan {
  orderId: string;
  groupName: string;
  paxCount: number;
  packageDays: number;
  segments: PlannedSegment[];
  weekdayViolations: number;
}

const MIN_PAX = 4;
const TARGET_PAX = 18;

const TOUR_META: Record<TourCode, { label: string; allowedWeekdays: number[] | null; flexible: boolean }> = {
  PINK_LAKE_3D: { label: '粉红湖3日', allowedWeekdays: [0, 5], flexible: false },
  PINK_LAKE_2D: { label: '粉红湖2日', allowedWeekdays: [3], flexible: false },
  WAVE_ROCK_1D: { label: '波浪岩', allowedWeekdays: [5], flexible: false },
  MAHE_1D: { label: '马河', allowedWeekdays: [6], flexible: false },
  ROTTNEST_1D: { label: '罗特尼斯岛', allowedWeekdays: null, flexible: true },
  CUSTOM: { label: '自定义团', allowedWeekdays: null, flexible: true },
};

const addDays = (dateString: string, days: number) => {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const getWeekday = (dateString: string) => new Date(`${dateString}T00:00:00`).getDay();

const normalizeTourCode = (name: string, duration: number): TourCode => {
  const normalized = name.trim().toLowerCase();

  if (normalized.includes('粉') && normalized.includes('3')) return 'PINK_LAKE_3D';
  if (normalized.includes('pink') && normalized.includes('3')) return 'PINK_LAKE_3D';
  if (normalized.includes('粉') && normalized.includes('2')) return 'PINK_LAKE_2D';
  if (normalized.includes('pink') && normalized.includes('2')) return 'PINK_LAKE_2D';
  if (normalized.includes('波浪') || normalized.includes('wave')) return 'WAVE_ROCK_1D';
  if (normalized.includes('马河') || normalized.includes('mahe') || normalized.includes('murchison')) return 'MAHE_1D';
  if (normalized.includes('罗岛') || normalized.includes('rottnest')) return 'ROTTNEST_1D';

  if (duration === 3) return 'PINK_LAKE_3D';
  if (duration === 2) return 'PINK_LAKE_2D';
  return 'CUSTOM';
};

const buildSegmentsFromProduct = (product: Product): TourTemplateSegment[] => {
  const tours = product.type === 'COMBINATION' && product.individualTours?.length
    ? product.individualTours
    : [product];

  return tours.map((tour, index) => {
    const code = normalizeTourCode(tour.name, tour.duration);
    const meta = TOUR_META[code];

    return {
      segmentId: `${product.id}-${tour.id}-${index}`,
      label: meta.label,
      code,
      durationDays: tour.duration,
      allowedWeekdays: meta.allowedWeekdays,
      isFlexible: meta.flexible,
      sourceProductId: tour.id,
    };
  });
};

const buildTourOrders = (groups: Group[]): TourOrder[] => {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] buildTourOrders:start', groups.length);
  }

  const result = groups
    .filter((group) => group.product)
    .map((group) => {
      const packageProduct = group.product!;
      const segments = buildSegmentsFromProduct(packageProduct);
      const itineraryStart = addDays(group.startDate.split('T')[0], 1);

      return {
        group,
        packageProduct,
        packageDays: packageProduct.duration,
        paxCount: group.numberOfPeople,
        itineraryStart,
        segments,
      };
    });

  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] buildTourOrders:end', result.length);
  }

  return result;
};

const lockedKey = (groupId: string, segmentId: string) => `${groupId}:${segmentId}`;

const scoreCandidate = (candidate: CandidatePlan, loads: Record<string, number>) => {
  let score = candidate.weekdayViolations * -1000;

  candidate.segments.forEach((segment) => {
    const loadKey = `${segment.code}:${segment.startDate}`;
    const existing = loads[loadKey] || 0;
    const projected = existing + segment.paxCount;

    if (existing > 0) score += 120;
    score += Math.max(0, TARGET_PAX - Math.abs(TARGET_PAX - projected));

    if (existing > 0 && existing < MIN_PAX && projected >= MIN_PAX) {
      score += 80;
    }

    if (projected > TARGET_PAX) {
      score -= (projected - TARGET_PAX) * 2;
    }
  });

  return score;
};

const sortByFlexibility = (segments: TourTemplateSegment[]) =>
  [...segments].sort((a, b) => {
    if (a.isFlexible !== b.isFlexible) return a.isFlexible ? 1 : -1;
    return a.durationDays - b.durationDays;
  });

const sortByPreferredWeekday = (segments: TourTemplateSegment[], direction: 'asc' | 'desc') =>
  [...segments].sort((a, b) => {
    const aDay = a.allowedWeekdays?.[0] ?? 99;
    const bDay = b.allowedWeekdays?.[0] ?? 99;
    if (aDay === bDay) {
      if (a.isFlexible !== b.isFlexible) return a.isFlexible ? 1 : -1;
      return a.durationDays - b.durationDays;
    }

    return direction === 'asc' ? aDay - bDay : bDay - aDay;
  });

const uniqueSequences = (sequences: TourTemplateSegment[][]) => {
  const seen = new Set<string>();

  return sequences.filter((sequence) => {
    const key = sequence.map((segment) => segment.segmentId).join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const buildSequenceCandidates = (segments: TourTemplateSegment[]) =>
  uniqueSequences([
    segments,
    sortByFlexibility(segments),
    sortByPreferredWeekday(segments, 'asc'),
    sortByPreferredWeekday(segments, 'desc'),
    [...segments].reverse(),
  ]);

const buildCandidatePlans = (order: TourOrder, lockedSegments: LockedSegmentMap): CandidatePlan[] => {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] buildCandidatePlans:start', order.group.name, order.segments.length);
  }
  const segmentPermutations = buildSequenceCandidates(order.segments);

  const result = segmentPermutations.map((permutation) => {
    let cursor = order.itineraryStart;
    let weekdayViolations = 0;
    const segments: PlannedSegment[] = [];

    for (const segment of permutation) {
      const segmentLock = lockedSegments[lockedKey(order.group.id, segment.segmentId)];
      if (segmentLock && segmentLock !== cursor) {
        return null;
      }

      const weekday = getWeekday(cursor);
      const violatesWeekday = !!segment.allowedWeekdays && !segment.allowedWeekdays.includes(weekday);
      if (violatesWeekday) weekdayViolations += 1;

      segments.push({
        segmentId: segment.segmentId,
        label: segment.label,
        code: segment.code,
        durationDays: segment.durationDays,
        startDate: cursor,
        endDateExclusive: addDays(cursor, segment.durationDays),
        paxCount: order.paxCount,
        groupId: order.group.id,
        groupName: order.group.name,
        packageDays: order.packageDays,
        isWeekdayViolation: violatesWeekday,
      });

      cursor = addDays(cursor, segment.durationDays);
    }

    return {
      orderId: order.group.id,
      groupName: order.group.name,
      paxCount: order.paxCount,
      packageDays: order.packageDays,
      segments,
      weekdayViolations,
    };
  }).filter((candidate): candidate is CandidatePlan => candidate !== null);

  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] buildCandidatePlans:end', order.group.name, result.length);
  }

  return result;
};

const choosePlans = (orders: TourOrder[], lockedSegments: LockedSegmentMap): PlanResult => {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] choosePlans:start', orders.length);
  }
  const loads: Record<string, number> = {};
  const warnings: string[] = [];
  const ordersWithCandidates = orders.map((order) => ({
    order,
    candidates: buildCandidatePlans(order, lockedSegments),
  }));

  const impossibleOrder = ordersWithCandidates.find(({ candidates }) => candidates.length === 0);
  if (impossibleOrder) {
    return {
      orders: [],
      departures: [],
      daySummary: [],
      warnings: [`${impossibleOrder.order.group.name} 无法在当前拖拽约束下保持连续排团，请换一个日期。`],
    };
  }

  ordersWithCandidates.sort((a, b) => a.candidates.length - b.candidates.length);

  const selectedOrders: PlannedOrder[] = [];
  for (const { order, candidates } of ordersWithCandidates) {
    let bestCandidate: CandidatePlan | null = null;
    let bestScore = Number.NEGATIVE_INFINITY;

    candidates.forEach((candidate) => {
      const score = scoreCandidate(candidate, loads);
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = candidate;
      }
    });

    if (!bestCandidate) continue;
    const chosenCandidate = bestCandidate as CandidatePlan;

    chosenCandidate.segments.forEach((segment: PlannedSegment) => {
      const loadKey = `${segment.code}:${segment.startDate}`;
      loads[loadKey] = (loads[loadKey] || 0) + segment.paxCount;
    });

    if (chosenCandidate.weekdayViolations > 0) {
      warnings.push(`${order.group.name} 需要破例调整固定团期，已标红显示。`);
    }

    selectedOrders.push({
      orderId: chosenCandidate.orderId,
      groupName: chosenCandidate.groupName,
      paxCount: chosenCandidate.paxCount,
      packageDays: chosenCandidate.packageDays,
      segments: chosenCandidate.segments,
      hasWeekdayViolation: chosenCandidate.weekdayViolations > 0,
    });
  }

  const departures = buildDepartures(selectedOrders);
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] choosePlans:end', selectedOrders.length, departures.length);
  }
  return {
    orders: selectedOrders,
    departures,
    daySummary: buildDaySummary(departures),
    warnings,
  };
};

const splitAssignments = (assignments: DepartureAssignment[]) => {
  const sorted = [...assignments].sort((a, b) => b.paxCount - a.paxCount);
  const a: DepartureAssignment[] = [];
  const b: DepartureAssignment[] = [];
  let aTotal = 0;
  let bTotal = 0;

  sorted.forEach((assignment) => {
    if (aTotal <= bTotal) {
      a.push(assignment);
      aTotal += assignment.paxCount;
    } else {
      b.push(assignment);
      bTotal += assignment.paxCount;
    }
  });

  return [
    { label: 'A' as const, assignments: a, total: aTotal },
    { label: 'B' as const, assignments: b, total: bTotal },
  ];
};

const buildAssignmentKey = (assignments: DepartureAssignment[]) =>
  assignments
    .map((assignment) => `${assignment.groupId}:${assignment.segmentId}`)
    .sort((a, b) => a.localeCompare(b))
    .join('|');

const buildDepartures = (plannedOrders: PlannedOrder[]): TourDeparture[] => {
  const buckets = new Map<string, {
    date: string;
    code: TourCode;
    label: string;
    durationDays: number;
    assignments: DepartureAssignment[];
    hasWeekdayViolation: boolean;
  }>();

  plannedOrders.forEach((order) => {
    order.segments.forEach((segment) => {
      const key = `${segment.code}:${segment.startDate}`;
      const existing = buckets.get(key);
      const assignment = {
        groupId: segment.groupId,
        groupName: segment.groupName,
        paxCount: segment.paxCount,
        segmentId: segment.segmentId,
      };

      if (existing) {
        existing.assignments.push(assignment);
        existing.hasWeekdayViolation = existing.hasWeekdayViolation || segment.isWeekdayViolation;
      } else {
        buckets.set(key, {
          date: segment.startDate,
          code: segment.code,
          label: segment.label,
          durationDays: segment.durationDays,
          assignments: [assignment],
          hasWeekdayViolation: segment.isWeekdayViolation,
        });
      }
    });
  });

  const departures: TourDeparture[] = [];
  buckets.forEach((bucket) => {
    const totalPax = bucket.assignments.reduce((sum, assignment) => sum + assignment.paxCount, 0);

    if (totalPax > TARGET_PAX) {
      splitAssignments(bucket.assignments).forEach((split) => {
        const reasons: string[] = [];
        if (split.total < MIN_PAX) reasons.push(`人数低于最低成团 ${MIN_PAX} 人`);
        if (bucket.hasWeekdayViolation) reasons.push('固定发团日被打破');

        departures.push({
          departureId: `${bucket.code}:${bucket.date}:${split.label}`,
          assignmentKey: buildAssignmentKey(split.assignments),
          date: bucket.date,
          code: bucket.code,
          label: `${bucket.label}${split.label}团`,
          durationDays: bucket.durationDays,
          totalPax: split.total,
          groupCount: split.assignments.length,
          splitLabel: split.label,
          assignments: split.assignments,
          isBelowMinimum: split.total < MIN_PAX,
          hasWeekdayViolation: bucket.hasWeekdayViolation,
          isException: split.total < MIN_PAX || bucket.hasWeekdayViolation,
          exceptionReasons: reasons,
        });
      });
      return;
    }

    const reasons: string[] = [];
    if (totalPax < MIN_PAX) reasons.push(`人数低于最低成团 ${MIN_PAX} 人`);
    if (bucket.hasWeekdayViolation) reasons.push('固定发团日被打破');

    departures.push({
      departureId: `${bucket.code}:${bucket.date}`,
      assignmentKey: buildAssignmentKey(bucket.assignments),
      date: bucket.date,
      code: bucket.code,
      label: bucket.label,
      durationDays: bucket.durationDays,
      totalPax,
      groupCount: bucket.assignments.length,
      splitLabel: null,
      assignments: bucket.assignments,
      isBelowMinimum: totalPax < MIN_PAX,
      hasWeekdayViolation: bucket.hasWeekdayViolation,
      isException: totalPax < MIN_PAX || bucket.hasWeekdayViolation,
      exceptionReasons: reasons,
    });
  });

  return departures.sort((a, b) => {
    if (a.date === b.date) return a.label.localeCompare(b.label, 'zh-CN');
    return a.date.localeCompare(b.date);
  });
};

const buildDaySummary = (departures: TourDeparture[]): DaySummaryItem[] => {
  const byDay = new Map<string, DaySummaryItem['departures']>();

  departures.forEach((departure) => {
    const existing = byDay.get(departure.date) || [];
    existing.push({
      key: departure.departureId,
      label: departure.label,
      totalPax: departure.totalPax,
      isException: departure.isException,
    });
    byDay.set(departure.date, existing);
  });

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayDepartures]) => ({
      date,
      departures: dayDepartures.sort((a, b) => a.label.localeCompare(b.label, 'zh-CN')),
    }));
};

export const planTourOperations = (groups: Group[], lockedSegments: LockedSegmentMap = {}): PlanResult => {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] plan:start', groups.length);
  }

  const plannedOrders: PlannedOrder[] = buildTourOrders(groups).map((order) => {
    let cursor = order.itineraryStart;
    let hasWeekdayViolation = false;

    const segments = order.segments.map((segment) => {
      const startDate = lockedSegments[lockedKey(order.group.id, segment.segmentId)] || cursor;
      const weekday = getWeekday(startDate);
      const isWeekdayViolation = !!segment.allowedWeekdays && !segment.allowedWeekdays.includes(weekday);

      if (isWeekdayViolation) {
        hasWeekdayViolation = true;
      }

      const plannedSegment: PlannedSegment = {
        segmentId: segment.segmentId,
        label: segment.label,
        code: segment.code,
        durationDays: segment.durationDays,
        startDate,
        endDateExclusive: addDays(startDate, segment.durationDays),
        paxCount: order.paxCount,
        groupId: order.group.id,
        groupName: order.group.name,
        packageDays: order.packageDays,
        isWeekdayViolation,
      };

      cursor = addDays(startDate, segment.durationDays);
      return plannedSegment;
    });

    return {
      orderId: order.group.id,
      groupName: order.group.name,
      paxCount: order.paxCount,
      packageDays: order.packageDays,
      segments,
      hasWeekdayViolation,
    };
  });

  const warnings = plannedOrders
    .filter((order) => order.hasWeekdayViolation)
    .map((order) => `${order.groupName} 需要破例调整固定团期，已标红显示。`);

  const departures = buildDepartures(plannedOrders);
  const result = {
    orders: plannedOrders,
    departures,
    daySummary: buildDaySummary(departures),
    warnings,
  };

  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[tour-ops-lib] plan:end', result.departures.length);
  }
  return result;
};

export const getDepartureDateSpan = (departure: Pick<TourDeparture, 'date' | 'durationDays'>) =>
  Array.from({ length: departure.durationDays }, (_, index) => addDays(departure.date, index));

export const getExclusiveEndDate = (departure: Pick<TourDeparture, 'date' | 'durationDays'>) =>
  addDays(departure.date, departure.durationDays);

export const getDepartureBadgeClass = (departure: TourDeparture) => {
  if (departure.isException) return 'bg-red-600 text-white border-red-700';

  switch (departure.code) {
    case 'PINK_LAKE_3D':
      return 'bg-yellow-300 text-gray-900 border-yellow-500';
    case 'PINK_LAKE_2D':
      return 'bg-pink-300 text-gray-900 border-pink-500';
    case 'WAVE_ROCK_1D':
      return 'bg-sky-400 text-white border-sky-600';
    case 'MAHE_1D':
      return 'bg-orange-300 text-gray-900 border-orange-500';
    case 'ROTTNEST_1D':
      return 'bg-emerald-400 text-white border-emerald-600';
    default:
      return 'bg-slate-300 text-slate-900 border-slate-500';
  }
};
