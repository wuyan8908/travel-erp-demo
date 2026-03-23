'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import MainLayout from '@/components/layout/MainLayout';
import ProductCalendarComponent from '@/components/ProductCalendar';
import { GET_GROUPS, GET_PRODUCTS } from '@/lib/graphql';
import { Group, Product } from '@/types';

export default function ProductCalendarPage() {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: groupsData, loading: groupsLoading } = useQuery(GET_GROUPS, {
    fetchPolicy: 'cache-and-network',
  });

  const { data: productsData, loading: productsLoading } = useQuery(GET_PRODUCTS, {
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });

  const groups: Group[] = groupsData?.groups || [];

  // Generate calendar events based on groups and their selected products
  const calendarEvents = useMemo(() => {
    const events = [];

    for (const group of groups) {
      if (!group.productId || !group.product) continue;

      const product = group.product;
      const startDate = new Date(group.startDate);
      const endDate = new Date(group.endDate);

      if (product.type === 'INDIVIDUAL') {
        // For individual products, show single bar
        events.push({
          id: `group-${group.id}`,
          title: `${group.name} - ${product.name}`,
          start: startDate,
          end: endDate,
          groupId: group.id,
          productId: product.id,
          productType: product.type,
          backgroundColor: '#3b82f6',
          borderColor: '#1d4ed8',
          extendedProps: {
            group,
            product,
            isIndividualProduct: true,
          }
        });
      } else if (product.type === 'COMBINATION' && product.individualTours) {
        // For combination products, show multiple bars for each individual tour
        const individualTours = product.individualTours;
        let currentDate = new Date(startDate);

        individualTours.forEach((tour, tourIndex) => {
          const tourStartDate = new Date(currentDate);
          const tourEndDate = new Date(currentDate);
          // For FullCalendar: end date is exclusive
          // For 1-day tour: start=Day1, end=Day1 (same day)
          // For 3-day tour: start=Day1, end=Day4 (exclusive, so shows Day1,2,3)
          let calendarEndDate;
          if (tour.duration === 1) {
            // For one-day tours, end date is the same as start date
            calendarEndDate = new Date(tourStartDate);
          } else {
            // For multi-day tours, end date is start + duration days (exclusive)
            calendarEndDate = new Date(tourStartDate);
            calendarEndDate.setDate(calendarEndDate.getDate() + tour.duration);
          }

          events.push({
            id: `group-${group.id}-tour-${tour.id}`,
            title: `${group.name} - ${tour.name}`,
            start: tourStartDate,
            end: calendarEndDate,
            groupId: group.id,
            productId: product.id,
            tourId: tour.id,
            productType: product.type,
            backgroundColor: '#8b5cf6',
            borderColor: '#7c3aed',
            // Enable individual tour dragging within group constraints
            constraint: {
              start: group.startDate,
              end: group.endDate
            },
            durationEditable: false, // Don't allow changing tour duration
            extendedProps: {
              group,
              product,
              tour,
              isIndividualTour: true,
              parentCombination: product.name,
              tourIndex: tourIndex, // Track tour order for resequencing
              originalStartDate: tourStartDate,
              groupStartDate: group.startDate,
              groupEndDate: group.endDate,
            }
          });

          // Move to next tour start date
          if (tour.duration === 1) {
            // For one-day tours, move to next day
            currentDate.setDate(currentDate.getDate() + 1);
          } else {
            currentDate = new Date(tourEndDate);
            currentDate.setDate(currentDate.getDate() + 1);
          }
        });
      }
    }

    return events;
  }, [groups]);

  // Generate monthly tour aggregation for the current view
  const generateMonthlyTourAggregation = useMemo(() => {
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

    const aggregation: Record<string, {
      tourName: string;
      tourType: string;
      productType: 'INDIVIDUAL' | 'COMBINATION';
      groups: { group: Group; numberOfPeople: number; dates: string[] }[];
      totalPeople: number;
      totalGroups: number;
      charterGroups: number;
      groupJoinGroups: number;
    }> = {};

    groups.forEach((group) => {
      if (!group.productId || !group.product) return;

      const product = group.product;
      const startDate = new Date(group.startDate);

      // Check if group tour overlaps with current month
      const endDate = new Date(group.endDate);
      if (endDate < monthStart || startDate > monthEnd) return;

      if (product.type === 'INDIVIDUAL') {
        if (!aggregation[product.id]) {
          aggregation[product.id] = {
            tourName: product.name,
            tourType: 'Individual Tour',
            productType: 'INDIVIDUAL',
            groups: [],
            totalPeople: 0,
            totalGroups: 0,
            charterGroups: 0,
            groupJoinGroups: 0
          };
        }

        const tourDates = [];
        for (let d = new Date(Math.max(startDate.getTime(), monthStart.getTime()));
             d <= Math.min(endDate.getTime(), monthEnd.getTime());
             d.setDate(d.getDate() + 1)) {
          tourDates.push(d.toISOString().split('T')[0]);
        }

        aggregation[product.id].groups.push({
          group,
          numberOfPeople: group.numberOfPeople,
          dates: tourDates
        });
        aggregation[product.id].totalPeople += group.numberOfPeople;
        aggregation[product.id].totalGroups++;

        if (group.tourType === 'CHARTER') {
          aggregation[product.id].charterGroups++;
        } else {
          aggregation[product.id].groupJoinGroups++;
        }
      } else if (product.type === 'COMBINATION' && product.individualTours) {
        const individualTours = product.individualTours;
        let currentDate = new Date(startDate);

        individualTours.forEach((tour) => {
          const tourEndDate = new Date(currentDate);
          if (tour.duration === 1) {
            // For one-day tours, end date is same as start date
          } else {
            tourEndDate.setDate(tourEndDate.getDate() + tour.duration - 1);
          }

          // Check if this individual tour overlaps with current month
          if (tourEndDate < monthStart || currentDate > monthEnd) {
            // Move to next tour start date
            if (tour.duration === 1) {
              currentDate.setDate(currentDate.getDate() + 1);
            } else {
              currentDate.setDate(currentDate.getDate() + tour.duration);
            }
            return;
          }

          if (!aggregation[tour.id]) {
            aggregation[tour.id] = {
              tourName: tour.name,
              tourType: `Part of ${product.name}`,
              productType: 'COMBINATION',
              groups: [],
              totalPeople: 0,
              totalGroups: 0,
              charterGroups: 0,
              groupJoinGroups: 0
            };
          }

          const tourDates = [];
          for (let d = new Date(Math.max(currentDate.getTime(), monthStart.getTime()));
               d <= Math.min(tourEndDate.getTime(), monthEnd.getTime());
               d.setDate(d.getDate() + 1)) {
            tourDates.push(d.toISOString().split('T')[0]);
          }

          aggregation[tour.id].groups.push({
            group,
            numberOfPeople: group.numberOfPeople,
            dates: tourDates
          });
          aggregation[tour.id].totalPeople += group.numberOfPeople;
          aggregation[tour.id].totalGroups++;

          if (group.tourType === 'CHARTER') {
            aggregation[tour.id].charterGroups++;
          } else {
            aggregation[tour.id].groupJoinGroups++;
          }

          // Move to next tour start date
          if (tour.duration === 1) {
            currentDate.setDate(currentDate.getDate() + 1);
          } else {
            currentDate.setDate(currentDate.getDate() + tour.duration);
          }
        });
      }
    });

    return aggregation;
  }, [groups, currentMonth]);

  // Update current month when calendar view changes
  const handleDatesSet = (dateInfo: any) => {
    const newMonth = new Date(dateInfo.view.currentStart);
    setCurrentMonth(newMonth);
  };

  const handleDateClick = (dateInfo: any) => {
    setSelectedDate(dateInfo.date);
  };

  const handleEventClick = (event: any) => {
    const group = event.extendedProps.group;
    setSelectedGroup(group);
  };

  const handleEventDrop = (info: any) => {
    console.log('Event dropped:', info);
    const event = info.event;
    const extendedProps = event.extendedProps;

    if (extendedProps.isIndividualTour) {
      // Handle individual tour reordering within combination product
      const group = extendedProps.group;
      const tour = extendedProps.tour;
      const newStartDate = event.start;

      // Validate the new date is within group constraints
      const groupStart = new Date(group.startDate);
      const groupEnd = new Date(group.endDate);

      if (newStartDate < groupStart || newStartDate > groupEnd) {
        console.warn('Tour moved outside group date range, reverting...');
        info.revert();
        return;
      }

      console.log(`Individual tour "${tour.name}" moved to:`, newStartDate);
      console.log(`Group: ${group.name}, Original dates: ${group.startDate} to ${group.endDate}`);

      // TODO: Here you would typically update the backend with new tour sequence
      // For now, we allow the visual change

      // Update other tours in the same group to avoid overlaps
      // This is where you'd implement the resequencing logic
      handleIndividualTourResequencing(group.id, tour.id, newStartDate);
    } else {
      // Handle regular group/product movement
      console.log('Regular event moved:', event.title);
    }
  };

  const handleIndividualTourResequencing = (groupId: string, movedTourId: string, newStartDate: Date) => {
    // Find all tours in the same group
    const groupTours = calendarEvents.filter(event =>
      event.groupId === groupId && event.extendedProps?.isIndividualTour
    );

    console.log(`Resequencing ${groupTours.length} tours in group ${groupId}`);
    console.log('Moved tour:', movedTourId, 'to date:', newStartDate);

    // Sort tours by their new positions
    groupTours.sort((a, b) => {
      if (a.tourId === movedTourId) return newStartDate.getTime() - new Date(b.start).getTime();
      if (b.tourId === movedTourId) return new Date(a.start).getTime() - newStartDate.getTime();
      return new Date(a.start).getTime() - new Date(b.start).getTime();
    });

    // Log the new sequence for debugging
    const sequence = groupTours.map(tour => ({
      tourName: tour.extendedProps.tour.name,
      newDate: tour.tourId === movedTourId ? newStartDate : tour.start
    }));

    console.log('New tour sequence:', sequence);
  };

  const loading = groupsLoading || productsLoading;

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Calendar</h1>
            <p className="text-gray-600">
              View and manage tour schedules with draggable individual tours
            </p>
          </div>
        </div>

        {/* Monthly Tour Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Monthly Tour Summary - {currentMonth.toLocaleDateString('en-AU', {
              year: 'numeric',
              month: 'long'
            })}
          </h3>
          {Object.keys(generateMonthlyTourAggregation).length > 0 ? (
            <div className="grid gap-6">
              {Object.entries(generateMonthlyTourAggregation).map(([tourId, tourInfo]) => (
                <div key={tourId} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">{tourInfo.tourName}</h4>
                      <p className="text-sm text-gray-600">{tourInfo.tourType}</p>
                    </div>
                    <div className="text-right">
                      <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mb-2">
                        Total: {tourInfo.totalPeople} people
                      </div>
                      <div className="text-sm text-gray-600">
                        {tourInfo.totalGroups} groups total
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-sm font-medium text-green-800">Charter Tours (包车定制)</div>
                      <div className="text-lg font-semibold text-green-900">{tourInfo.charterGroups} groups</div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <div className="text-sm font-medium text-purple-800">Group Join (散客拼团)</div>
                      <div className="text-lg font-semibold text-purple-900">{tourInfo.groupJoinGroups} groups</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm text-gray-600 font-medium">All Groups in {currentMonth.toLocaleDateString('en-AU', { month: 'long' })}:</p>
                    <div className="grid gap-3">
                      {tourInfo.groups.map((groupInfo, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-700">{groupInfo.group.name}</span>
                            <div className="flex items-center space-x-3">
                              <span className="text-sm text-gray-600">{groupInfo.numberOfPeople} people</span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                groupInfo.group.tourType === 'CHARTER'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-purple-100 text-purple-800'
                              }`}>
                                {groupInfo.group.tourType === 'CHARTER' ? '包车定制' : '散客拼团'}
                              </span>
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Tour Dates: </span>
                            {groupInfo.dates.length > 0 ? (
                              <span>{groupInfo.dates.length} days in {currentMonth.toLocaleDateString('en-AU', { month: 'long' })}</span>
                            ) : (
                              <span>No dates in current month</span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Contact: </span>
                            {groupInfo.group.contactPhone}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No tours scheduled for {currentMonth.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}
            </p>
          )}
        </div>

        {/* Calendar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <ProductCalendarComponent
            events={calendarEvents}
            onEventClick={handleEventClick}
            onEventDrop={handleEventDrop}
            onDateClick={handleDateClick}
            onDatesSet={handleDatesSet}
          />
        </div>

        {/* Legend */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Legend</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Individual Tours</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-500 rounded"></div>
              <span className="text-sm text-gray-600">Combination Tours (Individual Components)</span>
            </div>
          </div>
        </div>

        {/* Selected Group Info */}
        {selectedGroup && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Selected Group</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600">Group Name</label>
                <p className="text-gray-900">{selectedGroup.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">Number of People</label>
                <p className="text-gray-900">{selectedGroup.numberOfPeople}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">Contact Phone</label>
                <p className="text-gray-900">{selectedGroup.contactPhone}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">Product</label>
                <p className="text-gray-900">{selectedGroup.product?.name}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}