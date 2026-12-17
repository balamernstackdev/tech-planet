import { useEffect, useState } from 'react';
import { Award, Gift, Clock, Tag } from 'lucide-react';
import { loyaltyService } from '../../services/loyaltyService';
import type { LoyaltyAccount, LoyaltyTransaction, LoyaltyRule } from '../../services/loyaltyService';

export function Rewards() {
  const [balance, setBalance] = useState<LoyaltyAccount | null>(null);
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([]);
  const [rules, setRules] = useState<LoyaltyRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [balanceData, txData, rulesData] = await Promise.all([
          loyaltyService.getBalance(),
          loyaltyService.getTransactions(1, 20),
          loyaltyService.getRules()
        ]);
        setBalance(balanceData);
        setTransactions(txData.transactions);
        setRules(rulesData);
      } catch (error) {
        console.error('Failed to fetch loyalty data', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const redemptionRule = rules.find(r => r.ruleType === 'REDEMPTION');
  const purchaseRule = rules.find(r => r.ruleType === 'PURCHASE');
  
  const currentMonetaryValue = (balance && redemptionRule && redemptionRule.conversionRate) 
    ? (balance.availablePoints / redemptionRule.points) * redemptionRule.conversionRate 
    : 0;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 bg-secondary rounded-xl"></div>
        <div className="h-64 bg-secondary/50 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">My Rewards</h1>
        <p className="text-muted-foreground mt-2">Manage your loyalty points and unlock exclusive benefits.</p>
      </div>

      {/* Hero / Balance Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-primary text-primary-foreground p-6 rounded-xl shadow-lg relative overflow-hidden">
          <Award className="absolute right-[-20px] bottom-[-20px] w-32 h-32 opacity-10" />
          <h3 className="text-primary-foreground/80 font-medium mb-2">Available Points</h3>
          <div className="text-4xl font-bold">{balance?.availablePoints.toLocaleString() || 0}</div>
        </div>
        
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3 mb-2 text-muted-foreground">
            <Tag className="w-5 h-5 text-accent" />
            <h3 className="font-medium">Redemption Value</h3>
          </div>
          <div className="text-2xl font-bold">₹{currentMonetaryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3 mb-2 text-muted-foreground">
            <Gift className="w-5 h-5 text-success" />
            <h3 className="font-medium">Lifetime Earned</h3>
          </div>
          <div className="text-2xl font-bold">{balance?.lifetimeEarned.toLocaleString() || 0}</div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3 mb-2 text-muted-foreground">
            <Clock className="w-5 h-5 text-warning" />
            <h3 className="font-medium">Expiring Soon</h3>
          </div>
          <div className="text-2xl font-bold">0</div>
        </div>
      </div>

      {/* How to Earn */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-4">How to Earn Points</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {purchaseRule && (
            <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30">
              <div className="bg-primary/10 p-3 rounded-full text-primary">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">Purchases</h4>
                <p className="text-sm text-muted-foreground">
                  Earn {purchaseRule.points} point{purchaseRule.points > 1 ? 's' : ''} for every ₹100 spent on eligible orders.
                </p>
              </div>
            </div>
          )}
          {rules.find(r => r.ruleType === 'REVIEW') && (
            <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30">
              <div className="bg-accent/10 p-3 rounded-full text-accent">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">Write a Review</h4>
                <p className="text-sm text-muted-foreground">
                  Earn {rules.find(r => r.ruleType === 'REVIEW')?.points} points for every approved product review.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transactions */}
      <div>
        <h2 className="text-xl font-bold mb-4">Transaction History</h2>
        {transactions.length > 0 ? (
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {tx.description || tx.referenceType}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-secondary text-secondary-foreground rounded-full text-xs font-semibold">
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold">
                        <span className={tx.points > 0 ? 'text-success' : 'text-danger'}>
                          {tx.points > 0 ? '+' : ''}{tx.points}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-card border border-border rounded-xl">
            <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">No transactions yet</h3>
            <p className="text-muted-foreground">Start shopping to earn your first loyalty points!</p>
          </div>
        )}
      </div>
    </div>
  );
}
