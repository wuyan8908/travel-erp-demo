import { gql } from '@apollo/client';

// User Queries
export const GET_USERS = gql`
  query GetUsers {
    users {
      id
      email
      name
      role
      createdAt
      updatedAt
    }
  }
`;

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

export const REGISTER = gql`
  mutation Register($email: String!, $password: String!, $name: String!, $role: UserRole!) {
    register(email: $email, password: $password, name: $name, role: $role) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

export const CREATE_USER = gql`
  mutation CreateUser($email: String!, $name: String!, $role: UserRole!, $password: String!) {
    createUser(email: $email, name: $name, role: $role, password: $password) {
      id
      email
      name
      role
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $email: String, $name: String, $role: UserRole, $password: String) {
    updateUser(id: $id, email: $email, name: $name, role: $role, password: $password) {
      id
      email
      name
      role
      updatedAt
    }
  }
`;

export const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

// Driver Queries
export const GET_DRIVERS = gql`
  query GetDrivers {
    drivers {
      id
      name
      phone
      email
      licenseNumber
      available
      createdAt
      updatedAt
    }
  }
`;

export const GET_AVAILABLE_DRIVERS = gql`
  query GetAvailableDrivers($startDate: String!, $endDate: String!) {
    availableDrivers(startDate: $startDate, endDate: $endDate) {
      id
      name
      phone
      email
      licenseNumber
      available
    }
  }
`;

export const CREATE_DRIVER = gql`
  mutation CreateDriver($name: String!, $phone: String!, $email: String, $licenseNumber: String!) {
    createDriver(name: $name, phone: $phone, email: $email, licenseNumber: $licenseNumber) {
      id
      name
      phone
      email
      licenseNumber
      available
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_DRIVER = gql`
  mutation UpdateDriver($id: ID!, $name: String, $phone: String, $email: String, $licenseNumber: String, $available: Boolean) {
    updateDriver(id: $id, name: $name, phone: $phone, email: $email, licenseNumber: $licenseNumber, available: $available) {
      id
      name
      phone
      email
      licenseNumber
      available
      updatedAt
    }
  }
`;

export const DELETE_DRIVER = gql`
  mutation DeleteDriver($id: ID!) {
    deleteDriver(id: $id)
  }
`;

// Group Queries
export const GET_GROUPS = gql`
  query GetGroups {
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
          tourDetails {
            destination
            activities
            inclusions
          }
        }
        tourDetails {
          destination
          activities
          inclusions
        }
      }
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_GROUP = gql`
  mutation CreateGroup($name: String!, $numberOfPeople: Int!, $contactPhone: String!, $comments: String, $startDate: String!, $endDate: String!, $productId: ID, $tourType: TourType!) {
    createGroup(name: $name, numberOfPeople: $numberOfPeople, contactPhone: $contactPhone, comments: $comments, startDate: $startDate, endDate: $endDate, productId: $productId, tourType: $tourType) {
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
    }
  }
`;

export const UPDATE_GROUP = gql`
  mutation UpdateGroup($id: ID!, $name: String, $numberOfPeople: Int, $contactPhone: String, $comments: String, $startDate: String, $endDate: String, $productId: ID, $tourType: TourType) {
    updateGroup(id: $id, name: $name, numberOfPeople: $numberOfPeople, contactPhone: $contactPhone, comments: $comments, startDate: $startDate, endDate: $endDate, productId: $productId, tourType: $tourType) {
      id
      name
      numberOfPeople
      contactPhone
      comments
      startDate
      endDate
      productId
      tourType
      updatedAt
    }
  }
`;

export const DELETE_GROUP = gql`
  mutation DeleteGroup($id: ID!) {
    deleteGroup(id: $id)
  }
`;

// Room Queries
export const GET_ROOMS = gql`
  query GetRooms {
    rooms {
      id
      name
      type
      capacity
      available
      pricePerNight
      description
      amenities
      createdAt
      updatedAt
    }
  }
`;

export const GET_AVAILABLE_ROOMS = gql`
  query GetAvailableRooms($startDate: String!, $endDate: String!) {
    availableRooms(startDate: $startDate, endDate: $endDate) {
      id
      name
      type
      capacity
      available
      pricePerNight
      description
      amenities
    }
  }
`;

export const CREATE_ROOM = gql`
  mutation CreateRoom($name: String!, $type: String!, $capacity: Int!, $pricePerNight: Float!, $description: String, $amenities: [String!]) {
    createRoom(name: $name, type: $type, capacity: $capacity, pricePerNight: $pricePerNight, description: $description, amenities: $amenities) {
      id
      name
      type
      capacity
      available
      pricePerNight
      description
      amenities
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_ROOM = gql`
  mutation UpdateRoom($id: ID!, $name: String, $type: String, $capacity: Int, $pricePerNight: Float, $available: Boolean, $description: String, $amenities: [String!]) {
    updateRoom(id: $id, name: $name, type: $type, capacity: $capacity, pricePerNight: $pricePerNight, available: $available, description: $description, amenities: $amenities) {
      id
      name
      type
      capacity
      available
      pricePerNight
      description
      amenities
      updatedAt
    }
  }
`;

export const DELETE_ROOM = gql`
  mutation DeleteRoom($id: ID!) {
    deleteRoom(id: $id)
  }
`;

// Vehicle Queries
export const GET_VEHICLES = gql`
  query GetVehicles {
    vehicles {
      id
      make
      model
      year
      licensePlate
      capacity
      type
      available
      driverId
      driver {
        id
        name
        phone
      }
      createdAt
      updatedAt
    }
  }
`;

export const GET_AVAILABLE_VEHICLES = gql`
  query GetAvailableVehicles {
    availableVehicles {
      id
      make
      model
      year
      licensePlate
      capacity
      type
      available
      driverId
      driver {
        id
        name
        phone
      }
    }
  }
`;

export const GET_VEHICLES_BY_DRIVER = gql`
  query GetVehiclesByDriver($driverId: ID!) {
    vehiclesByDriver(driverId: $driverId) {
      id
      make
      model
      year
      licensePlate
      capacity
      type
      available
    }
  }
`;

export const CREATE_VEHICLE = gql`
  mutation CreateVehicle($make: String!, $model: String!, $year: Int!, $licensePlate: String!, $capacity: Int!, $type: VehicleType!, $driverId: ID) {
    createVehicle(make: $make, model: $model, year: $year, licensePlate: $licensePlate, capacity: $capacity, type: $type, driverId: $driverId) {
      id
      make
      model
      year
      licensePlate
      capacity
      type
      available
      driverId
      driver {
        id
        name
      }
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_VEHICLE = gql`
  mutation UpdateVehicle($id: ID!, $make: String, $model: String, $year: Int, $licensePlate: String, $capacity: Int, $type: VehicleType, $available: Boolean, $driverId: ID) {
    updateVehicle(id: $id, make: $make, model: $model, year: $year, licensePlate: $licensePlate, capacity: $capacity, type: $type, available: $available, driverId: $driverId) {
      id
      make
      model
      year
      licensePlate
      capacity
      type
      available
      driverId
      driver {
        id
        name
      }
      updatedAt
    }
  }
`;

export const DELETE_VEHICLE = gql`
  mutation DeleteVehicle($id: ID!) {
    deleteVehicle(id: $id)
  }
`;

// Booking Queries
export const GET_BOOKINGS = gql`
  query GetBookings {
    bookings {
      id
      name
      groupId
      driverId
      roomId
      startDate
      endDate
      status
      totalAmount
      notes
      createdAt
      updatedAt
      group {
        id
        name
        numberOfPeople
        contactPhone
      }
      driver {
        id
        name
        phone
      }
      room {
        id
        name
        type
      }
    }
  }
`;

export const GET_BOOKINGS_BY_DATE_RANGE = gql`
  query GetBookingsByDateRange($startDate: String!, $endDate: String!) {
    bookingsByDateRange(startDate: $startDate, endDate: $endDate) {
      id
      name
      groupId
      driverId
      roomId
      startDate
      endDate
      status
      totalAmount
      notes
      group {
        id
        name
        numberOfPeople
        contactPhone
      }
      driver {
        id
        name
        phone
      }
      room {
        id
        name
        type
      }
    }
  }
`;

export const CREATE_BOOKING = gql`
  mutation CreateBooking($name: String, $groupId: ID!, $driverId: ID, $roomId: ID, $startDate: String!, $endDate: String!, $totalAmount: Float!, $notes: String) {
    createBooking(name: $name, groupId: $groupId, driverId: $driverId, roomId: $roomId, startDate: $startDate, endDate: $endDate, totalAmount: $totalAmount, notes: $notes) {
      id
      name
      groupId
      driverId
      roomId
      startDate
      endDate
      status
      totalAmount
      notes
      createdAt
      updatedAt
      group {
        id
        name
        numberOfPeople
      }
      driver {
        id
        name
      }
      room {
        id
        name
      }
    }
  }
`;

export const UPDATE_BOOKING = gql`
  mutation UpdateBooking($id: ID!, $name: String, $driverId: ID, $roomId: ID, $startDate: String, $endDate: String, $status: BookingStatus, $totalAmount: Float, $notes: String) {
    updateBooking(id: $id, name: $name, driverId: $driverId, roomId: $roomId, startDate: $startDate, endDate: $endDate, status: $status, totalAmount: $totalAmount, notes: $notes) {
      id
      name
      groupId
      driverId
      roomId
      startDate
      endDate
      status
      totalAmount
      notes
      updatedAt
    }
  }
`;

export const DELETE_BOOKING = gql`
  mutation DeleteBooking($id: ID!) {
    deleteBooking(id: $id)
  }
`;

// Notification Queries
export const GET_NOTIFICATIONS = gql`
  query GetNotifications($userId: ID!, $limit: Int) {
    notifications(userId: $userId, limit: $limit) {
      id
      userId
      type
      status
      priority
      title
      message
      recipient
      metadata
      scheduledAt
      sentAt
      deliveredAt
      readAt
      createdAt
      updatedAt
    }
  }
`;

export const GET_NOTIFICATION = gql`
  query GetNotification($id: ID!) {
    notification(id: $id) {
      id
      userId
      type
      status
      priority
      title
      message
      recipient
      metadata
      scheduledAt
      sentAt
      deliveredAt
      readAt
      createdAt
      updatedAt
    }
  }
`;

// Notification Mutations
export const SEND_NOTIFICATION = gql`
  mutation SendNotification($userId: ID!, $type: NotificationType!, $recipient: String!, $title: String!, $message: String!, $priority: NotificationPriority, $metadata: JSON) {
    sendNotification(userId: $userId, type: $type, recipient: $recipient, title: $title, message: $message, priority: $priority, metadata: $metadata) {
      id
      userId
      type
      status
      priority
      title
      message
      recipient
      metadata
      createdAt
      updatedAt
    }
  }
`;

export const MARK_NOTIFICATION_AS_READ = gql`
  mutation MarkNotificationAsRead($id: ID!) {
    markNotificationAsRead(id: $id) {
      id
      status
      readAt
      updatedAt
    }
  }
`;

export const SEND_BOOKING_NOTIFICATION = gql`
  mutation SendBookingNotification($bookingId: ID!, $userId: ID!, $recipient: String!, $type: NotificationType!, $title: String!, $message: String!) {
    sendBookingNotification(bookingId: $bookingId, userId: $userId, recipient: $recipient, type: $type, title: $title, message: $message) {
      success
      notification {
        id
        userId
        type
        status
        priority
        title
        message
        recipient
        metadata
        createdAt
      }
      messageId
      error
    }
  }
`;

// Product Queries
export const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      name
      type
      duration
      description
      price
      isActive
      individualTourIds
      tourDetails {
        destination
        activities
        inclusions
      }
      createdAt
      updatedAt
    }
  }
`;

export const GET_PRODUCT = gql`
  query GetProduct($id: ID!) {
    product(id: $id) {
      id
      name
      type
      duration
      description
      price
      isActive
      individualTourIds
      individualTours {
        id
        name
        type
        duration
        price
        tourDetails {
          destination
          activities
          inclusions
        }
      }
      tourDetails {
        destination
        activities
        inclusions
      }
      createdAt
      updatedAt
    }
  }
`;

export const GET_ACTIVE_PRODUCTS = gql`
  query GetActiveProducts {
    activeProducts {
      id
      name
      type
      duration
      description
      price
      tourDetails {
        destination
        activities
        inclusions
      }
    }
  }
`;

export const GET_INDIVIDUAL_PRODUCTS = gql`
  query GetIndividualProducts {
    individualProducts {
      id
      name
      type
      duration
      description
      price
      tourDetails {
        destination
        activities
        inclusions
      }
    }
  }
`;

export const GET_COMBINATION_PRODUCTS = gql`
  query GetCombinationProducts {
    combinationProducts {
      id
      name
      type
      duration
      description
      price
      individualTours {
        id
        name
        duration
        tourDetails {
          destination
        }
      }
    }
  }
`;

// Product Mutations
export const CREATE_PRODUCT = gql`
  mutation CreateProduct($name: String!, $type: ProductType!, $duration: Int!, $description: String, $price: Float!, $individualTourIds: [ID!], $tourDetails: TourDetailsInput) {
    createProduct(name: $name, type: $type, duration: $duration, description: $description, price: $price, individualTourIds: $individualTourIds, tourDetails: $tourDetails) {
      id
      name
      type
      duration
      description
      price
      isActive
      individualTourIds
      tourDetails {
        destination
        activities
        inclusions
      }
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($id: ID!, $name: String, $type: ProductType, $duration: Int, $description: String, $price: Float, $isActive: Boolean, $individualTourIds: [ID!], $tourDetails: TourDetailsInput) {
    updateProduct(id: $id, name: $name, type: $type, duration: $duration, description: $description, price: $price, isActive: $isActive, individualTourIds: $individualTourIds, tourDetails: $tourDetails) {
      id
      name
      type
      duration
      description
      price
      isActive
      individualTourIds
      tourDetails {
        destination
        activities
        inclusions
      }
      updatedAt
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: ID!) {
    deleteProduct(id: $id)
  }
`;