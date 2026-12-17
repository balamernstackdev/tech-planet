import apiClient from '../lib/apiClient';

export interface LoyaltyAccount {
  id: string;
  userId: string;
  availablePoints: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
}

export interface LoyaltyTransaction {
  id: string;
  type: string;
  points: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceType: string;
  referenceId: string;
  description: string;
  createdAt: string;
}

export interface LoyaltyRule {
  id: string;
  ruleType: string;
  points: number;
  minimumValue: number;
  maximumValue?: number;
  conversionRate?: number;
}

export const loyaltyService = {
  getBalance: async (): Promise<LoyaltyAccount> => {
    const response = await apiClient.get('/customer/rewards/balance');
    return response.data.data;
  },
  
  getTransactions: async (page = 1, limit = 10) => {
    const response = await apiClient.get(`/customer/rewards/transactions?page=${page}&limit=${limit}`);
    return response.data.data;
  },

  getRules: async (): Promise<LoyaltyRule[]> => {
    const response = await apiClient.get('/customer/rewards/rules');
    return response.data.data;
  }
};
