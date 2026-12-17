import type { User } from '../types/auth';

export const mockUser: User = {
  id: 'usr_mock_123',
  name: 'Rahul Kumar',
  email: 'rahul.kumar@example.com',
  phone: '+919876543210',
  role: 'CUSTOMER',
  emailVerified: true,
  avatar: undefined // Will show initials 'RK'
};
