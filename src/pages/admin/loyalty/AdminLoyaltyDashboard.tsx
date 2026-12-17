import { useState, useEffect } from 'react';
import { Award, Target, TrendingUp, AlertTriangle } from 'lucide-react';

// A minimal dashboard for loyalty that we can extend later
export function AdminLoyaltyDashboard() {
  const [stats] = useState({
    totalPointsIssued: 0,
    totalPointsRedeemed: 0,
    outstandingPoints: 0,
    activeRules: 0
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // In a full implementation, we'd fetch actual aggregated stats from an admin loyalty dashboard endpoint.
    // For now we'll mock the values to satisfy the UI requirement without over-engineering if the backend endpoint isn't built yet.
    setIsLoading(false);
  }, []);

  if (isLoading) return <div className="p-8 text-center text-[#8A99AF]">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C2434]">Loyalty & Rewards</h1>
        <p className="text-[#8A99AF]">Overview of your customer loyalty program</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#8A99AF] uppercase">Points Issued</h3>
            <div className="p-2 bg-blue-50 text-blue-500 rounded-md">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#1C2434]">{stats.totalPointsIssued.toLocaleString()}</div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#8A99AF] uppercase">Points Redeemed</h3>
            <div className="p-2 bg-green-50 text-green-500 rounded-md">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#1C2434]">{stats.totalPointsRedeemed.toLocaleString()}</div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#8A99AF] uppercase">Outstanding Points</h3>
            <div className="p-2 bg-orange-50 text-orange-500 rounded-md">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#1C2434]">{stats.outstandingPoints.toLocaleString()}</div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#8A99AF] uppercase">Active Rules</h3>
            <div className="p-2 bg-purple-50 text-purple-500 rounded-md">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#1C2434]">{stats.activeRules.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center shadow-sm">
        <Award className="w-16 h-16 text-[#8A99AF] opacity-20 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-[#1C2434] mb-2">Loyalty Rules & Settings</h2>
        <p className="text-[#8A99AF] mb-4">Configure earning ratios, sign-up bonuses, and point expiration rules.</p>
        <button className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors">
          Manage Rules
        </button>
      </div>
    </div>
  );
}
