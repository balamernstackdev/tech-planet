export function NetBankingForm() {
  const banks = [
    'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank', 'IndusInd Bank'
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-2">Select Your Bank</label>
        <select className="w-full bg-background border border-border focus:border-accent rounded-md px-3 py-2 outline-none focus:ring-2">
          <option value="" disabled selected>Select Bank...</option>
          {banks.map(bank => (
            <option key={bank} value={bank}>{bank}</option>
          ))}
        </select>
      </div>
      <p className="text-xs text-muted-foreground">You will be redirected to your bank's secure website to complete the payment.</p>
    </div>
  );
}
