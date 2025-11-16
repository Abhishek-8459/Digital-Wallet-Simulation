import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { walletService } from '../services/api';
import toast from 'react-hot-toast';
import Logo from '../assets/Logo.png';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [sendStep, setSendStep] = useState(1); // 1: Recipient, 2: Amount, 3: Confirm
  const [isVerifying, setIsVerifying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [recipientInfo, setRecipientInfo] = useState<{
    id?: string;
    username?: string;
    name?: string;
    senderId?: string;
    senderUsername?: string;
  } | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Array<{
    id: string | number;
    type?: string;
    amount: number;
    status?: string;
    description?: string;
    timestamp?: string | number | Date;
  }>>([]);
  
  const [sendData, setSendData] = useState({
    recipient: '',
    amount: '',
    mpin: '',
  });
  const [addMoneyData, setAddMoneyData] = useState({
    amount: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchBalance();
    fetchRecent();
  }, []);

  const fetchBalance = async () => {
    try {
      setIsLoading(true);
      const response = await walletService.getBalance();
      setBalance(response.data.balance || 0);
    } catch (error) {
      toast.error('Failed to fetch balance');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRecent = async () => {
    try {
      const res: any = await walletService.getTransactions?.();
      const raw = res?.data?.transactions || res?.data?.data || res?.data || [];
      const normalized = (Array.isArray(raw) ? raw : []).map((t: any) => ({
        id: String(t.id ?? t._id ?? Math.random().toString(36).slice(2)),
        type: String(t.type ?? t.transactionType ?? '').toUpperCase(),
        status: String(t.status ?? '').toUpperCase(),
        amount: Number(t.amount ?? 0),
        date: t.date ?? t.timestamp ?? t.time ?? undefined,
        details: t.details ?? t.description ?? undefined,
        description: t.description ?? undefined,
        timestamp: t.timestamp ?? undefined,
      }));
      const sorted = [...normalized].sort((a: any, b: any) => new Date(b.date || b.timestamp || 0).getTime() - new Date(a.date || a.timestamp || 0).getTime());
      setRecentTransactions(sorted.slice(0, 10));
    } catch (e) {
      // Silently ignore; section will show empty state
    }
  };

  const verifyRecipient = async (receiverId: string) => {
    try {
      setIsVerifying(true);
      setError('');
      const res = await walletService.verifyReceiver(receiverId);
      const data = res?.data?.data || res?.data;
      if (!data || !data.receiverId) {
        setError('User not found');
        return;
      }
      setRecipientInfo({
        id: data.receiverId,
        username: data.receiverUsername,
        senderId: data.senderId,
        senderUsername: data.senderUsername,
      });
      setSendStep(2);
    } catch (error: any) {
      setError(error?.response?.data?.message || 'User not found');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSendMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (sendStep === 1) {
      if (!sendData.recipient.trim()) {
        setError('Please enter a receiver ID');
        return;
      }
      await verifyRecipient(sendData.recipient);
      return;
    }

    if (sendStep === 2) {
      const amount = parseFloat(sendData.amount);
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid amount');
        return;
      }
      if (amount > balance) {
        setError('Insufficient balance');
        return;
      }
      setSendStep(3);
      setError('');
      return;
    }

    // Step 3: Confirm with MPIN
    if (sendStep === 3) {
      if (sendData.mpin.length !== 4) {
        setError('Please enter a valid 4-digit MPIN');
        return;
      }

      try {
        setIsProcessing(true);
        if (!recipientInfo?.id || !recipientInfo?.senderId) {
          setError('Verification data missing. Please restart.');
          return;
        }
        await walletService.sendMoney({
          sender: recipientInfo.senderId!,
          receiver: recipientInfo.id!,
          mpin: sendData.mpin,
          amount: Math.trunc(parseFloat(sendData.amount)),
        });
        
        toast.success('Money sent successfully!');
        setShowSendModal(false);
        setSendStep(1);
        setRecipientInfo(null);
        setSendData({ recipient: '', amount: '', mpin: '' });
        fetchBalance();
        fetchRecent();
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to send money');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await walletService.addMoney(parseFloat(addMoneyData.amount));
      toast.success('Money added successfully!');
      setShowAddMoneyModal(false);
      fetchBalance();
      fetchRecent();
      setAddMoneyData({ amount: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add money');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">

      {/* HEADER */}
      <header className="w-full px-4 sm:px-6 lg:px-8 pt-6">
        <div className="max-w-7xl mx-auto bg-slate-800 text-white rounded-2xl shadow-xl px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Brand */}
            <div className="flex items-center space-x-3">
              <img src={Logo} alt="Logo" className="h-35 w-60 rounded-md object-cover" />
            </div>
            {/* Right actions */}
            <div className="flex items-center space-x-4">
              <span className="hidden sm:inline text-sm text-slate-200">{user?.username}</span>
              <button className="h-8 w-8 rounded-full bg-slate-700/70 hover:bg-slate-700 grid place-items-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 2a7 7 0 00-7 7v3.586l-1.707 1.707A1 1 0 004 16h16a1 1 0 00.707-1.707L19 12.586V9a7 7 0 00-7-7zm0 20a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
              </button>
              <button className="h-8 w-8 rounded-full bg-slate-700/70 hover:bg-slate-700 grid place-items-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.089.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.93l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.425-.384-.765-.781-.93-.398-.165-.854-.143-1.204.107l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.449l.527-.738c.25-.35.272-.806.107-1.203-.165-.397-.505-.71-.93-.781l-.894-.148C3.398 13.02 3 12.55 3 12V10.906c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.764-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.806..272 1.204.107.397-.165.71-.505.78-.93l.149-.894z"/></svg>
              </button>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md text-white bg-slate-700 hover:bg-slate-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">

        {/* BALANCE CARD */}
        <div className="relative overflow-hidden rounded-3xl shadow-2xl mb-8">
          <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-600 text-white p-8">
            <h2 className="text-lg text-indigo-100">Available Balance</h2>
            <p className="mt-2 text-5xl font-bold drop-shadow-sm">
              ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          {/* soft abstract texture */}
          <div className="pointer-events-none absolute inset-0 opacity-25">
            <div className="absolute -top-8 -left-8 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Send Money */}
          <button
            onClick={() => setShowSendModal(true)}
            className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-center"
          >
            <div className="mx-auto h-10 w-10 rounded-full grid place-items-center border border-gray-200 text-gray-700 group-hover:text-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4M4 17h12m0 0l-4 4m4-4l-4-4"/></svg>
            </div>
            <div className="mt-3 text-sm font-medium text-gray-800">Send Money</div>
          </button>

          {/* Add Money */}
          <button
            onClick={() => setShowAddMoneyModal(true)}
            className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-center"
          >
            <div className="mx-auto h-10 w-10 rounded-full grid place-items-center border border-gray-200 text-gray-700 group-hover:text-green-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div className="mt-3 text-sm font-medium text-gray-800">Add Money</div>
          </button>

          {/* Transactions (active underline) */}
          <button
            onClick={() => navigate('/transactions')}
            className="relative bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-center"
          >
            <div className="mx-auto h-10 w-10 rounded-full grid place-items-center border border-gray-200 text-gray-700 group-hover:text-purple-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/></svg>
            </div>
            <div className="mt-3 text-sm font-medium text-gray-800">Transactions</div>
            <div className="absolute left-1/2 -bottom-1 h-1 w-12 -translate-x-1/2 rounded-full bg-purple-500"></div>
          </button>

          {/* Bills & Recharges */}
          <button className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-center">
            <div className="mx-auto h-10 w-10 rounded-full grid place-items-center border border-gray-200 text-gray-700 group-hover:text-amber-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
            <div className="mt-3 text-sm font-medium text-gray-800">Bills & Recharges</div>
          </button>
        </div>

        {/* RECENT TRANSACTIONS */}
        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-gray-800 font-semibold">Recent Transactions</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((tx: any) => {
                const statusU = String(tx.status || '').toUpperCase();
                const typeU = String(tx.type || '').toUpperCase();
                const isCredit = typeU ? typeU === 'CREDIT' : Number(tx.amount) > 0;
                const isPending = statusU.includes('PEND');
                const isSuccess = statusU.includes('SUCCESS');
                const reasonU = String(tx.details || tx.description || '').toUpperCase();
                const failedNoDebit = (
                  statusU.includes('INVALID MPIN') ||
                  statusU.includes('INSUFFICIENT BALANCE') ||
                  reasonU.includes('INVALID MPIN') ||
                  reasonU.includes('INSUFFICIENT BALANCE') ||
                  statusU === 'FAILED'
                );
                const showNeutral = !isCredit && failedNoDebit;
                const amountPrefix = isCredit ? '+' : showNeutral ? '' : '-';
                const amountClass = isCredit ? 'text-green-600' : showNeutral ? 'text-gray-600' : 'text-red-600';
                const absAmt = Math.abs(Number(tx.amount || 0));
                const dateStr = tx.date || tx.timestamp || '';
                const d = new Date(dateStr);
                const dateLabel = isNaN(d.getTime()) ? (dateStr || '') : d.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
                const titleLabel = failedNoDebit
                  ? 'Transaction Failed'
                  : isSuccess
                    ? (isCredit ? 'Credited' : 'Debited')
                    : (tx.details || tx.description || (isCredit ? 'Money received' : 'Money sent'));
                const badgeText = failedNoDebit
                  ? 'Transaction Failed'
                  : isSuccess
                    ? (isCredit ? 'Credited' : 'Debited')
                    : (isPending ? 'Pending' : (tx.status || ''));
                const statusColor = isSuccess
                  ? 'bg-green-100 text-green-700'
                  : isPending
                    ? 'bg-amber-100 text-amber-700'
                    : failedNoDebit
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700';
                return (
                  <div key={tx.id} className="px-6 py-4">
                    <div className="flex items-center">
                      <div className={`h-9 w-9 rounded-full grid place-items-center mr-3 ${isCredit ? 'bg-green-100 text-green-600' : showNeutral ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-600'}`}>
                        {isCredit ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"/></svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">{titleLabel}</p>
                          <div className={`text-sm font-semibold ${amountClass}`}>
                            {amountPrefix}₹{absAmt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">
                            {dateLabel}
                          </span>
                          {statusU && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>{badgeText}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">No transactions yet</div>
            )}
          </div>
        </div>

      </main>

      {/* SEND MONEY MODAL */}
      {showSendModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {sendStep === 1 ? 'Send Money' : sendStep === 2 ? 'Enter Amount' : 'Confirm Payment'}
              </h2>
              <div className="flex space-x-1">
                {[1, 2, 3].map((step) => (
                  <div 
                    key={step}
                    className={`h-2 w-2 rounded-full ${step <= sendStep ? 'bg-indigo-600' : 'bg-gray-300'}`}
                  />
                ))}
              </div>
            </div>

            <form onSubmit={handleSendMoney} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
                  {error}
                </div>
              )}

              {/* Step 1: Receiver ID */}
              {sendStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Receiver ID
                    </label>
                    <input
                      className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter receiver ID"
                      value={sendData.recipient}
                      onChange={(e) => {
                        setError('');
                        setSendData({...sendData, recipient: e.target.value});
                      }}
                      autoFocus
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Amount */}
              {sendStep === 2 && recipientInfo && (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Sending to</p>
                    <p className="font-medium">{recipientInfo.username || recipientInfo.id}</p>
                    <p className="text-sm text-gray-500">ID: {recipientInfo.id}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                      <input
                        type="number"
                        className="w-full border rounded-lg p-3 pl-8 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="0.00"
                        value={sendData.amount}
                        onChange={(e) => {
                          setError('');
                          setSendData({...sendData, amount: e.target.value});
                        }}
                        autoFocus
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Available: ₹{balance.toFixed(2)}</p>
                  </div>
                </div>
              )}

              {/* Step 3: Confirm with MPIN */}
              {sendStep === 3 && recipientInfo && (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Recipient</span>
                      <span className="font-medium">{recipientInfo.username || recipientInfo.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Amount</span>
                      <span className="font-medium">₹{parseFloat(sendData.amount).toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Enter MPIN to confirm
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      pattern="[0-9]{4}"
                      className="w-full border rounded-lg p-3 text-center text-xl tracking-widest focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="••••"
                      value={sendData.mpin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 4) {
                          setError('');
                          setSendData({...sendData, mpin: value});
                        }
                      }}
                      autoFocus
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (sendStep === 1) {
                      setShowSendModal(false);
                      // Reset state when closing
                      setTimeout(() => {
                        setSendStep(1);
                        setRecipientInfo(null);
                        setSendData({ recipient: '', amount: '', mpin: '' });
                        setError('');
                      }, 300);
                    } else {
                      setSendStep(prev => prev - 1);
                      setError('');
                    }
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  {sendStep === 1 ? 'Cancel' : 'Back'}
                </button>

                <button
                  type="submit"
                  disabled={isVerifying || isProcessing}
                  className={`px-6 py-2 rounded-lg ${
                    isVerifying || isProcessing
                      ? 'bg-indigo-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700'
                  } text-white`}
                >
                  {isVerifying ? (
                    'Verifying...'
                  ) : isProcessing ? (
                    'Processing...'
                  ) : sendStep === 3 ? (
                    'Confirm & Send'
                  ) : (
                    'Continue'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MONEY MODAL */}
      {showAddMoneyModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Add Money</h2>
            <form onSubmit={handleAddMoney} className="space-y-4">

              <input
                className="w-full border rounded p-2"
                placeholder="Amount"
                type="number"
                value={addMoneyData.amount}
                onChange={(e) => setAddMoneyData({...addMoneyData, amount: e.target.value})}
              />

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddMoneyModal(false)}
                  className="px-4 py-2 bg-gray-200 rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded"
                >
                  Add Money
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;
