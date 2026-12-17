/**
 * Formats a number to Indian Rupee currency string.
 * @param amount The amount to format
 * @returns Formatted currency string (e.g., ₹1,24,999)
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount)) return '₹0';
  return '₹' + amount.toLocaleString('en-IN');
}
