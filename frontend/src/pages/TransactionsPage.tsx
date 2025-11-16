import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { walletService } from '../services/api';
import toast from 'react-hot-toast';
import Logo from '../assets/Logo.png';

interface Transaction {
  id: string;
  type: string; // 'CREDIT' | 'DEBIT'
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | string;
  amount: number;
  date?: string; // backend LocalDateTime
  details?: string; // backend-provided message/description
  description?: string; // fallback from older payloads
  timestamp?: string; // fallback from older payloads
  recipient?: string;
  sender?: string;
}

const TransactionsPage = () => {
  const { user, logout } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const res: any = await walletService.getTransactions?.();
      const raw = res?.data?.transactions || res?.data?.data || res?.data || [];
      const normalized: Transaction[] = (Array.isArray(raw) ? raw : []).map((t: any) => ({
        id: String(t.id ?? t._id ?? Math.random().toString(36).slice(2)),
        type: String(t.type ?? t.transactionType ?? '').toUpperCase(),
        status: String(t.status ?? '').toUpperCase(),
        amount: Number(t.amount ?? 0),
        date: t.date ?? t.timestamp ?? t.time ?? undefined,
        details: t.details ?? t.description ?? undefined,
        description: t.description ?? undefined,
        timestamp: t.timestamp ?? undefined,
        recipient: t.recipient ?? t.to ?? undefined,
        sender: t.sender ?? t.from ?? undefined,
      }));
      setTransactions(normalized);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString || '';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isFailedNoDebit = (t: Transaction) => {
    const statusU = (t.status || '').toUpperCase();
    const reasonU = (t.details || t.description || '').toUpperCase();
    // Treat these as failed without debit
    return (
      statusU.includes('INVALID MPIN') ||
      statusU.includes('INSUFFICIENT BALANCE') ||
      reasonU.includes('INVALID MPIN') ||
      reasonU.includes('INSUFFICIENT BALANCE') ||
      statusU === 'FAILED'
    );
  };

  const getTransactionType = (type: string) => {
    return type && type.toUpperCase() === 'CREDIT' ? 'Credit' : 'Debit';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { bg: string; text: string; icon: JSX.Element } } = {
      COMPLETED: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        icon: (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      PENDING: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        icon: (
          <svg className="h-4 w-4 mr-1 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        )
      },
      FAILED: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        icon: (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
      }
    };

    const config = statusConfig[status] || {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      icon: (
        <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h2a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
      )
    };

    return (
      <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.icon}
        {status.charAt(0) + status.slice(1).toLowerCase()}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div className="max-w-7xl mx-auto py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                  </div>
                  <div className="mt-4 h-4 bg-gray-100 rounded w-2/3"></div>
                  <div className="mt-6 flex justify-between items-center">
                    <div className="h-3 bg-gray-100 rounded w-1/4"></div>
                    <div className="h-8 bg-gray-200 rounded-lg w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col overflow-hidden">
      {/* Header (match Dashboard) */}
      <header className="w-full px-4 sm:px-6 lg:px-8 pt-6">
        <div className="max-w-7xl mx-auto bg-slate-800 text-white rounded-2xl shadow-xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src={Logo} alt="Logo" className="h-35 w-60 rounded-md object-cover" />
            </div>
            <div className="flex items-center space-x-4">
              <span className="hidden sm:inline text-sm text-slate-200">{user?.username}</span>
              <button className="h-8 w-8 rounded-full bg-slate-700/70 hover:bg-slate-700 grid place-items-center" onClick={() => navigate('/dashboard')}>
                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 12l9-9 9 9h-3v7a2 2 0 01-2 2h-2a2 2 0 01-2-2v-3H8v3a2 2 0 01-2 2H4a2 2 0 01-2-2v-7H3z"/></svg>
              </button>
              <button className="h-8 w-8 rounded-full bg-slate-700/70 hover:bg-slate-700 grid place-items-center" onClick={handleLogout}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M16 13v-2H7V7l-5 5 5 5v-4h9zM20 3h-8v2h8v14h-8v2h8a2 2 0 002-2V5a2 2 0 00-2-2z"/></svg>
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

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="min-h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white rounded-2xl shadow-sm min-h-[calc(100vh-12rem)] flex flex-col">
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {isLoading ? 'Loading...' : `${transactions.length} transactions found`}
                  </p>
                </div>

                <div className="mt-4 sm:mt-0">
                  <div className="relative rounded-lg bg-gray-50 p-1 flex">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      className="block w-full pl-10 pr-3 py-2 border-0 bg-transparent focus:ring-0 focus:outline-none text-sm"
                    />
                    <button className="px-3 py-1 text-sm font-medium text-indigo-600 hover:text-indigo-700">
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions List */}
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                // Skeleton Loader
                <div className="space-y-4 p-6">
                  {Array(5).fill(0).map((_, idx) => (
                    <div key={idx} className="animate-pulse bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                      </div>
                      <div className="mt-2 h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="mt-4 flex justify-between items-center">
                        <div className="h-3 bg-gray-200 rounded w-24"></div>
                        <div className="h-3 bg-gray-200 rounded w-20"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : transactions.length > 0 ? (
                // Transactions List
                <div className="divide-y divide-gray-100">
                  {transactions.map((transaction) => {
                    const statusU = (transaction.status || '').toUpperCase();
                    const typeU = (transaction.type || '').toUpperCase();
                    const isCredit = typeU ? typeU === 'CREDIT' : Number(transaction.amount) > 0;
                    const isPending = statusU.includes('PEND');
                    const isSuccess = statusU.includes('SUCCESS'); // covers SUCCESSFULL/SUCCESSFULLY
                    const failedNoDebit = isFailedNoDebit(transaction);
                    const showNeutral = !isCredit && failedNoDebit;
                    const amountPrefix = isCredit ? '+' : showNeutral ? '' : '-';
                    const amountClass = isCredit ? 'text-green-600' : showNeutral ? 'text-gray-600' : 'text-red-600';
                    const titleLabel = failedNoDebit
                      ? 'Transaction Failed'
                      : isSuccess
                        ? (isCredit ? 'Credited' : 'Debited')
                        : (transaction.details || transaction.description || 'Transaction');
                    const badgeText = failedNoDebit
                      ? 'Transaction Failed'
                      : isSuccess
                        ? (isCredit ? 'Credited' : 'Debited')
                        : (isPending ? 'Pending' : (transaction.status || ''));
                    return (
                      <div key={transaction.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start">
                          <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                            isCredit ? 'bg-green-50 text-green-600' : showNeutral ? 'bg-gray-50 text-gray-600' : 'bg-red-50 text-red-600'
                          }`}>
                            {isCredit ? (
                              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            ) : (
                              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            )}
                          </div>
                          <div className="ml-4 flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-medium text-gray-900">
                                {titleLabel}
                              </h3>
                              <span className={`text-sm font-medium ${amountClass}`}>
                                {amountPrefix}₹{Math.abs(transaction.amount).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="mt-1 text-sm text-gray-500">
                              {transaction.recipient && `To: ${transaction.recipient}`}
                              {transaction.sender && `From: ${transaction.sender}`}
                            </div>
                            <div className="mt-1 text-xs text-gray-400">
                              ID: {transaction.id}
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                isSuccess
                                  ? 'bg-green-100 text-green-800'
                                  : isPending
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : failedNoDebit
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-800'
                              }`}>
                                {badgeText}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatDate(transaction.date || transaction.timestamp || '')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // Empty State
                <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                  <svg className="h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No transactions</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Get started by making your first transaction.
                  </p>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      New Transaction
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TransactionsPage;
