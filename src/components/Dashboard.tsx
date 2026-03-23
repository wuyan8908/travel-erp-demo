'use client';

import { useQuery } from '@apollo/client/react';
import { GET_BOOKINGS, GET_DRIVERS, GET_GROUPS, GET_ROOMS, GET_VEHICLES } from '@/lib/graphql';
import { Calendar, Users, Car, Building, BookOpen, TrendingUp, Truck, DollarSign, Activity, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Booking, Vehicle } from '@/types';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  change?: string;
  changeType?: 'positive' | 'negative';
}

function StatCard({ title, value, icon: Icon, change, changeType }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${
              changeType === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              {change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${
          changeType === 'positive' ? 'bg-green-100' : 'bg-blue-100'
        }`}>
          <Icon className={`h-6 w-6 ${
            changeType === 'positive' ? 'text-green-600' : 'text-blue-600'
          }`} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: bookingsData, loading: bookingsLoading } = useQuery(GET_BOOKINGS);
  const { data: driversData, loading: driversLoading } = useQuery(GET_DRIVERS);
  const { data: groupsData, loading: groupsLoading } = useQuery(GET_GROUPS);
  const { data: roomsData, loading: roomsLoading } = useQuery(GET_ROOMS);
  const { data: vehiclesData, loading: vehiclesLoading } = useQuery(GET_VEHICLES);

  const isLoading = bookingsLoading || driversLoading || groupsLoading || roomsLoading || vehiclesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const bookings = bookingsData?.bookings || [];
  const drivers = driversData?.drivers || [];
  const groups = groupsData?.groups || [];
  const rooms = roomsData?.rooms || [];
  const vehicles = vehiclesData?.vehicles || [];

  // Basic counts
  const totalBookings = bookings.length;
  const totalDrivers = drivers.length;
  const totalGroups = groups.length;
  const totalRooms = rooms.length;
  const totalVehicles = vehicles.length;

  // Active bookings and availability
  const activeBookings = bookings.filter(
    (booking: Booking) => booking.status === 'CONFIRMED' || booking.status === 'PENDING'
  ).length;

  const availableDrivers = drivers.filter(
    (driver) => driver.available
  ).length;

  const availableRooms = rooms.filter(
    (room) => room.available
  ).length;

  const availableVehicles = vehicles.filter(
    (vehicle: Vehicle) => vehicle.available
  ).length;

  // Revenue calculations
  const totalRevenue = bookings.reduce(
    (sum: number, booking: Booking) => sum + (booking.totalAmount || 0), 0
  );

  const monthlyRevenue = bookings
    .filter((booking: Booking) => {
      const bookingDate = new Date(booking.createdAt);
      const currentMonth = new Date();
      return bookingDate.getMonth() === currentMonth.getMonth() &&
             bookingDate.getFullYear() === currentMonth.getFullYear();
    })
    .reduce((sum: number, booking: Booking) => sum + (booking.totalAmount || 0), 0);

  // Booking status breakdown
  const bookingsByStatus = {
    PENDING: bookings.filter((b: Booking) => b.status === 'PENDING').length,
    CONFIRMED: bookings.filter((b: Booking) => b.status === 'CONFIRMED').length,
    COMPLETED: bookings.filter((b: Booking) => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter((b: Booking) => b.status === 'CANCELLED').length,
  };

  const recentBookings = [...bookings]
    .sort((a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Recent activity - latest 10 bookings and status changes
  const recentActivity = [...bookings]
    .sort((a: Booking, b: Booking) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10)
    .map((booking: Booking) => ({
      id: booking.id,
      type: 'booking',
      message: `Booking ${booking.status.toLowerCase()} for ${booking.group.name}`,
      timestamp: booking.updatedAt,
      status: booking.status,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your travel management system</p>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          change={`$${monthlyRevenue.toLocaleString()} this month`}
          changeType="positive"
        />
        <StatCard
          title="Active Bookings"
          value={`${activeBookings}/${totalBookings}`}
          icon={BookOpen}
          change={`${bookingsByStatus.PENDING} pending`}
        />
        <StatCard
          title="Available Drivers"
          value={`${availableDrivers}/${totalDrivers}`}
          icon={Car}
        />
        <StatCard
          title="Available Rooms"
          value={`${availableRooms}/${totalRooms}`}
          icon={Building}
        />
      </div>

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Available Vehicles"
          value={`${availableVehicles}/${totalVehicles}`}
          icon={Truck}
        />
        <StatCard
          title="Total Groups"
          value={totalGroups}
          icon={Users}
        />
        <StatCard
          title="Confirmed Bookings"
          value={bookingsByStatus.CONFIRMED}
          icon={TrendingUp}
          changeType="positive"
        />
        <StatCard
          title="Completed Bookings"
          value={bookingsByStatus.COMPLETED}
          icon={Activity}
          changeType="positive"
        />
      </div>

      {/* Booking Status Breakdown */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-yellow-600 font-bold text-lg">{bookingsByStatus.PENDING}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">Pending</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-green-600 font-bold text-lg">{bookingsByStatus.CONFIRMED}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">Confirmed</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-blue-600 font-bold text-lg">{bookingsByStatus.COMPLETED}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">Completed</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-red-600 font-bold text-lg">{bookingsByStatus.CANCELLED}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">Cancelled</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
          </div>
          <div className="p-6">
            {recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking: Booking) => (
                  <div key={booking.id} className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div>
                      <p className="font-medium text-gray-900">{booking.group?.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.group?.numberOfPeople} people
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-800'
                          : booking.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        ${booking.totalAmount}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No recent bookings</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6 space-y-4">
            <Link href="/bookings" className="block">
              <div className="w-full flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                <div className="flex items-center space-x-3">
                  <Plus className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-blue-900">Create New Booking</span>
                </div>
                <ChevronRight className="h-4 w-4 text-blue-600" />
              </div>
            </Link>

            <Link href="/groups" className="block">
              <div className="w-full flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors cursor-pointer">
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-900">Add New Group</span>
                </div>
                <ChevronRight className="h-4 w-4 text-green-600" />
              </div>
            </Link>

            <Link href="/drivers" className="block">
              <div className="w-full flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer">
                <div className="flex items-center space-x-3">
                  <Car className="h-5 w-5 text-purple-600" />
                  <span className="font-medium text-purple-900">Register Driver</span>
                </div>
                <ChevronRight className="h-4 w-4 text-purple-600" />
              </div>
            </Link>

            <Link href="/calendar" className="block">
              <div className="w-full flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-orange-600" />
                  <span className="font-medium text-orange-900">View Calendar</span>
                </div>
                <ChevronRight className="h-4 w-4 text-orange-600" />
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <div className="p-6">
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-b-0">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      activity.status === 'CONFIRMED' ? 'bg-green-500' :
                      activity.status === 'PENDING' ? 'bg-yellow-500' :
                      activity.status === 'COMPLETED' ? 'bg-blue-500' :
                      'bg-red-500'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}