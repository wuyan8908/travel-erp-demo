'use client';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { getExclusiveEndDate, TourDeparture } from '@/lib/tourOperations';

interface TourOperationsCalendarProps {
  departures: TourDeparture[];
  selectedDepartureId?: string | null;
  onSelectDeparture?: (departure: TourDeparture) => void;
  onMoveDeparture?: (departure: TourDeparture, newDate: string) => void;
}

const colorForDeparture = (departure: TourDeparture) => {
  if (departure.isException) {
    return {
      backgroundColor: '#dc2626',
      borderColor: '#991b1b',
      textColor: '#ffffff',
    };
  }

  switch (departure.code) {
    case 'PINK_LAKE_3D':
      return { backgroundColor: '#fde047', borderColor: '#ca8a04', textColor: '#111827' };
    case 'PINK_LAKE_2D':
      return { backgroundColor: '#f9a8d4', borderColor: '#db2777', textColor: '#111827' };
    case 'WAVE_ROCK_1D':
      return { backgroundColor: '#38bdf8', borderColor: '#0369a1', textColor: '#ffffff' };
    case 'MAHE_1D':
      return { backgroundColor: '#fdba74', borderColor: '#ea580c', textColor: '#111827' };
    case 'ROTTNEST_1D':
      return { backgroundColor: '#34d399', borderColor: '#059669', textColor: '#ffffff' };
    default:
      return { backgroundColor: '#cbd5e1', borderColor: '#64748b', textColor: '#111827' };
  }
};

export default function TourOperationsCalendar({
  departures,
  selectedDepartureId,
  onSelectDeparture,
  onMoveDeparture,
}: TourOperationsCalendarProps) {
  const initialDate = departures[0]?.date;
  const events = departures.map((departure) => {
    const colors = colorForDeparture(departure);
    return {
      id: departure.departureId,
      title: `${departure.label} ${departure.totalPax}`,
      start: departure.date,
      end: getExclusiveEndDate(departure),
      allDay: true,
      ...colors,
      extendedProps: {
        departure,
        isSelected: selectedDepartureId === departure.departureId,
      },
    };
  });

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <FullCalendar
        key={initialDate || 'empty'}
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        initialDate={initialDate}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: '',
        }}
        editable
        dayMaxEvents={6}
        eventStartEditable
        events={events}
        eventClick={(info) => {
          onSelectDeparture?.(info.event.extendedProps.departure as TourDeparture);
        }}
        eventDrop={(info) => {
          const departure = info.event.extendedProps.departure as TourDeparture;
          const newDate = info.event.startStr;

          if (!newDate) {
            info.revert();
            return;
          }

          onMoveDeparture?.(departure, newDate);
        }}
        eventContent={(eventInfo) => {
          const departure = eventInfo.event.extendedProps.departure as TourDeparture;
          const isSelected = eventInfo.event.extendedProps.isSelected as boolean;

          return (
            <div
              className={`rounded px-1.5 py-1 text-[11px] leading-tight ${isSelected ? 'ring-2 ring-black/50' : ''}`}
            >
              <div className="font-semibold">{departure.label}</div>
              <div>{departure.totalPax}人</div>
              <div>{departure.groupCount}单</div>
            </div>
          );
        }}
        eventClassNames={(eventInfo) => {
          const departure = eventInfo.event.extendedProps.departure as TourDeparture;
          return [
            'tour-ops-event',
            departure.isException ? 'tour-ops-event-exception' : '',
          ];
        }}
        height="auto"
      />
    </div>
  );
}
