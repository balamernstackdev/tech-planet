import type { Address } from '../types/address';

export const mockAddresses: Address[] = [
  {
    id: 'addr_1',
    userId: 'usr_mock_123',
    fullName: 'Rahul Kumar',
    phone: '+919876543210',
    addressLine1: '123 Main Street',
    addressLine2: 'Apartment 4B',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '625001',
    country: 'India',
    type: 'Home',
    isDefault: true
  },
  {
    id: 'addr_2',
    userId: 'usr_mock_123',
    fullName: 'Rahul Kumar',
    phone: '+919876543210',
    addressLine1: 'Tech Park, Building 2',
    addressLine2: 'Level 5, Workspace Solutions',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600001',
    country: 'India',
    type: 'Work',
    isDefault: false
  }
];
