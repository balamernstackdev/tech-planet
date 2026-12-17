import type { User } from '../types/auth';

export const userService = {
  async updateProfile(data: Partial<User>): Promise<User> {
    // API: PATCH /api/v1/users/profile
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: 'usr_mock_123',
          name: data.name || 'Rahul Kumar',
          email: data.email || 'rahul.kumar@example.com',
          phone: data.phone || '+919876543210',
          role: 'CUSTOMER',
          emailVerified: true,
        });
      }, 800);
    });
  }
};
