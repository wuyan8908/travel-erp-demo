'use client';

import { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

interface ProductCalendarProps {
  events: any[];
  onEventClick?: (event: any) => void;
  onEventDrop?: (info: any) => void;
  onDateClick?: (dateInfo: any) => void;
  onDatesSet?: (dateInfo: any) => void;
}

export default function ProductCalendar({ events, onEventClick, onEventDrop, onDateClick, onDatesSet }: ProductCalendarProps) {
  const handleEventClick = (clickInfo: any) => {
    if (onEventClick) {
      onEventClick(clickInfo.event);
    }
  };

  const handleEventDrop = (dropInfo: any) => {
    console.log('Event dropped:', dropInfo);

    // Calculate the number of days moved
    const start = dropInfo.event.start;
    const originalStart = dropInfo.oldEvent.start;
    const daysDiff = Math.round((start.getTime() - originalStart.getTime()) / (1000 * 60 * 60 * 24));

    // Update the event's end date accordingly
    const originalEnd = dropInfo.oldEvent.end;
    const newEnd = new Date(originalEnd);
    newEnd.setDate(newEnd.getDate() + daysDiff);

    dropInfo.event.setEnd(newEnd);

    // Call the parent handler
    if (onEventDrop) {
      onEventDrop({
        event: dropInfo.event,
        oldEvent: dropInfo.oldEvent,
        daysDiff,
        newStart: start,
        newEnd: newEnd,
      });
    }
  };

  const handleEventResize = (resizeInfo: any) => {
    console.log('Event resized:', resizeInfo);
    // Handle event resizing if needed
  };

  const handleDateClick = (dateClickInfo: any) => {
    if (onDateClick) {
      onDateClick(dateClickInfo);
    }
  };

  return (
    <div className="h-[800px]">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        headerToolbar={{
          left: 'prev next today',
          center: 'title',
          right: 'dayGridMonth timeGridWeek timeGridDay',
        }}
        initialView="dayGridMonth"
        height={800}
        editable={true}
        droppable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={false}
        weekends={true}
        allDaySlot={true}
        events={events}
        eventClick={handleEventClick}
        eventDrop={handleEventDrop}
        eventResize={handleEventResize}
        dateClick={handleDateClick}
        datesSet={onDatesSet}
        eventOverlap={true}
        selectOverlap={true}
        eventConstraint={{
          start: '00:00:00',
          end: '24:00:00',
        }}
        businessHours={{
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          startTime: '00:00:00',
          endTime: '24:00:00',
        }}
        eventDisplay="block"
        eventTextColor="#ffffff"
        eventBorderWidth={2}
        eventContent={(eventInfo) => {
          const { extendedProps } = eventInfo.event;
          const isIndividualTour = extendedProps.isIndividualTour;
          const isIndividualProduct = extendedProps.isIndividualProduct;
          const group = extendedProps.group;

          return (
            <div className="p-1 cursor-move relative">
              {/* Group indicator for combination tours */}
              {isIndividualTour && (
                <div className="absolute -top-1 -left-1 w-3 h-3 bg-white rounded-full border-2 border-purple-500 text-xs flex items-center justify-center">
                  <span className="text-purple-600 font-bold" style={{ fontSize: '8px' }}>
                    {extendedProps.tourIndex + 1}
                  </span>
                </div>
              )}

              <div className="font-medium text-xs leading-tight">
                {isIndividualTour ? extendedProps.tour.name : eventInfo.event.title}
              </div>

              {isIndividualTour && extendedProps.parentCombination && (
                <div className="text-xs opacity-75 mt-1">
                  {group?.name} - {extendedProps.parentCombination}
                </div>
              )}

              <div className="text-xs opacity-75 flex items-center justify-between">
                <span>{group?.numberOfPeople} people</span>
                {isIndividualTour && (
                  <span className="bg-white bg-opacity-20 px-1 rounded text-xs">
                    {extendedProps.tour.duration}d
                  </span>
                )}
              </div>

              {/* Draggable indicator */}
              {isIndividualTour && (
                <div className="absolute -bottom-1 -right-1 text-white opacity-60">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 19V17H9V19H7ZM11 19V17H13V19H11ZM15 19V17H17V19H15ZM7 15V13H9V15H7ZM11 15V13H13V15H11ZM15 15V13H17V15H15ZM7 11V9H9V11H7ZM11 11V9H13V11H11ZM15 11V9H17V11H15Z"/>
                  </svg>
                </div>
              )}
            </div>
          );
        }}
        dayHeaderContent={(headerInfo) => {
          return (
            <div className="text-sm font-medium">
              {headerInfo.text}
            </div>
          );
        }}
        eventClassNames={(eventInfo) => {
          const { extendedProps } = eventInfo.event;
          const classes = ['fc-event-draggable'];

          if (extendedProps.isIndividualTour) {
            classes.push('border-l-4', 'border-l-purple-400');
          } else if (extendedProps.isIndividualProduct) {
            classes.push('border-l-4', 'border-l-blue-400');
          }

          return classes;
        }}
        eventDidMount={(mountInfo) => {
          // Add custom styling to events
          const element = mountInfo.el;
          element.style.cursor = 'move';
          element.title = `${mountInfo.event.title}\nClick to view details\nDrag to reschedule`;
        }}
        nowIndicator={true}
        aspectRatio={1.5}
      />

      {/* Instructions */}
      {/* <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
        <p className="font-medium mb-1">Calendar Instructions:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Drag events to reschedule tours</li>
          <li>Blue bars represent individual tours</li>
          <li>Purple bars represent individual components of combination tours</li>
          <li>Click events to view group details</li>
        </ul>
      </div> */}
    </div>
  );
}