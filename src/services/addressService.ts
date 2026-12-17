import type { Address } from '../types/address';
import { mockAddresses } from '../mocks/mockAddresses';

export const addressService = {
  async getAddresses(): Promise<Address[]> {
    // API: GET /api/v1/addresses
    return new Promise(resolve => setTimeout(() => resolve(mockAddresses), 600));
  },

  async addAddress(data: Omit<Address, 'id' | 'userId'>): Promise<Address> {
    // API: POST /api/v1/addresses
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...data,
          id: `addr_${Date.now()}`,
          userId: 'usr_mock_123'
        });
      }, 800);
    });
  },

  async updateAddress(id: string, data: Partial<Address>): Promise<Address> {
    // API: PATCH /api/v1/addresses/:id
    return new Promise((resolve) => {
      setTimeout(() => {
        const addr = mockAddresses.find(a => a.id === id) || mockAddresses[0];
        resolve({ ...addr, ...data });
      }, 800);
    });
  },

  async deleteAddress(_id: string): Promise<void> {
    // API: DELETE /api/v1/addresses/:id
    return new Promise(resolve => setTimeout(resolve, 800));
  }
};
