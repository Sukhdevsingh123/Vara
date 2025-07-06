import React, { useState, useEffect } from 'react';
// import { useLending } from '../hooks/useLending';
import { useStore } from '../store/useStore';


import { motion, AnimatePresence } from 'framer-motion';
import {
  PiggyBank,
  TrendingUp,
  AlertTriangle,
  Shield,
  DollarSign,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Info,
  ArrowUpDown,
  Wallet,
  Clock,
  Target,
  Activity,
  CheckCircle,
  X
} from 'lucide-react';

const Lending = () => {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState('USDC');
  const [amount, setAmount] = useState('');
  const [useAsCollateral, setUseAsCollateral] = useState(true);
  const [activeTab, setActiveTab] = useState('lending');



  const { lend, borrow, connectWallet, program, loading, txStatus, userInfo, fetchUserInfo } = useStore();
  // Mock data for markets
  const markets = [
    {
      symbol: 'Vara/Vft',
      name: 'USD Coin',
      supplyAPY: 6.2,
      borrowAPY: 8.5,
      utilization: 75.3,
      totalSupply: '125.5M',
      totalBorrow: '94.2M',
      liquidity: '31.3M',
      price: 1.00,
      logo: '💵'
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      supplyAPY: 4.8,
      borrowAPY: 7.2,
      utilization: 68.9,
      totalSupply: '45.2K',
      totalBorrow: '31.1K',
      liquidity: '14.1K',
      price: 2067.50,
      logo: '⟠'
    },
    {
      symbol: 'USDT',
      name: 'Tether',
      supplyAPY: 5.9,
      borrowAPY: 8.1,
      utilization: 82.1,
      totalSupply: '89.7M',
      totalBorrow: '73.6M',
      liquidity: '16.1M',
      price: 1.00,
      logo: '₮'
    },
    {
      symbol: 'WBTC',
      name: 'Wrapped Bitcoin',
      supplyAPY: 3.5,
      borrowAPY: 6.8,
      utilization: 45.2,
      totalSupply: '1.2K',
      totalBorrow: '542',
      liquidity: '658',
      price: 43250.00,
      logo: '₿'
    },
  ];

  // User positions
  const userSupplies = [
    { symbol: 'USDC', supplied: 10500, apy: 6.2, collateralEnabled: true, value: 10500 },
    { symbol: 'ETH', supplied: 4.0, apy: 4.8, collateralEnabled: true, value: 8270 },
  ];

  const userBorrows = [
    { symbol: 'USDC', borrowed: 5000, apy: 8.5, value: 5000 },
    { symbol: 'ETH', borrowed: 1.5, apy: 7.2, value: 3101 },
  ];

  const healthFactor = 2.15;
  const borrowLimit = 14500;
  const borrowLimitUsed = 8101;
  const borrowLimitPercentage = (borrowLimitUsed / borrowLimit) * 100;

  const getHealthFactorColor = (factor: number) => {
    if (factor >= 2) return 'text-green-400';
    if (factor >= 1.5) return 'text-yellow-400';
    if (factor >= 1.1) return 'text-orange-400';
    return 'text-red-400';
  };

  const getHealthFactorBg = (factor: number) => {
    if (factor >= 2) return 'bg-green-500';
    if (factor >= 1.5) return 'bg-yellow-500';
    if (factor >= 1.1) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const Modal = ({ isOpen, onClose, title, children }: any) => (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-surface border border-gray-700 rounded-xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">{title}</h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        <div className="card p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Value Locked</p>
              <p className="text-2xl font-bold text-white">$2.8B</p>
              <p className="text-success text-sm flex items-center mt-1">
                <TrendingUp className="h-4 w-4 mr-1" />
                +15.2%
              </p>
            </div>
            <div className="bg-primary-500/20 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-primary-400" />
            </div>
          </div>
        </div>

        <div className="card p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Borrowed</p>
              <p className="text-2xl font-bold text-white">$1.9B</p>
              <p className="text-purple-400 text-sm flex items-center mt-1">
                <Activity className="h-4 w-4 mr-1" />
                68% Utilization
              </p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-lg">
              <PiggyBank className="h-6 w-6 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="card p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Your Net APY</p>
              <p className="text-2xl font-bold text-white">4.7%</p>
              <p className="text-teal-400 text-sm flex items-center mt-1">
                <Target className="h-4 w-4 mr-1" />
                Optimized
              </p>
            </div>
            <div className="bg-teal-500/20 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-teal-400" />
            </div>
          </div>
        </div>

        <div className="card p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Health Factor</p>
              <p className={`text-2xl font-bold ${getHealthFactorColor(healthFactor)}`}>
                {healthFactor.toFixed(2)}
              </p>
              <p className="text-success text-sm">Healthy</p>
            </div>
            <div className="bg-success/20 p-3 rounded-lg">
              <Shield className="h-6 w-6 text-success" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Markets Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">Markets</h3>
          <div className="flex items-center space-x-2 text-gray-400">
            <Info className="h-4 w-4" />
            <span className="text-sm">Click on assets to Lending or borrowing</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left text-gray-400 py-3 font-medium">Asset</th>
                <th className="text-right text-gray-400 py-3 font-medium">Lending APY</th>
                <th className="text-right text-gray-400 py-3 font-medium">Borrow APY</th>
                <th className="text-right text-gray-400 py-3 font-medium">Utilization</th>
                <th className="text-right text-gray-400 py-3 font-medium">Liquidity</th>
                <th className="text-right text-gray-400 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {markets.map((market, index) => (
                <motion.tr
                  key={market.symbol}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                >
                  <td className="py-4">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{market.logo}</div>
                      <div>
                        <p className="text-white font-medium">{market.symbol}</p>
                        <p className="text-gray-400 text-sm">{market.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <span className="text-success font-medium">{market.supplyAPY.toFixed(2)}%</span>
                  </td>
                  <td className="py-4 text-right">
                    <span className="text-red-400 font-medium">{market.borrowAPY.toFixed(2)}%</span>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                          style={{ width: `${market.utilization}%` }}
                        />
                      </div>
                      <span className="text-white text-sm">{market.utilization.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <span className="text-gray-300">{market.liquidity}</span>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedAsset(market.symbol);
                          console.log("Market lending", market.symbol)
                          setActiveTab('lending');
                          setActiveModal('lending');
                        }}

                        className="bg-success hover:bg-success/80 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                      >
                        Lending
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAsset(market.symbol);
                          setActiveTab('borrow');
                          setActiveModal('borrow');
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                      >
                        Borrow
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* My Positions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* lending Positions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Your Supplies</h3>
            <div className="text-right">
              <p className="text-sm text-gray-400">Total Supplied</p>
              <p className="text-lg font-bold text-white">$18,770</p>
            </div>
          </div>

          <div className="space-y-4">
            {userSupplies.map((position, index) => {
              const market = markets.find(m => m.symbol === position.symbol);
              return (
                <motion.div
                  key={position.symbol}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-xl">{market?.logo}</div>
                      <div>
                        <p className="text-white font-medium">{position.symbol}</p>
                        <p className="text-success text-sm">{position.apy}% APY</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium">
                        {position.supplied.toLocaleString()} {position.symbol}
                      </p>
                      <p className="text-gray-400 text-sm">${position.value.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setUseAsCollateral(!position.collateralEnabled)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${position.collateralEnabled ? 'bg-success' : 'bg-gray-600'
                          }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${position.collateralEnabled ? 'translate-x-5' : 'translate-x-1'
                            }`}
                        />
                      </button>
                      <span className="text-sm text-gray-300">Use as collateral</span>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedAsset(position.symbol);
                          setActiveTab('lending');
                          setActiveModal('lending');
                        }}
                        className="bg-success hover:bg-success/80 text-white px-3 py-1 rounded text-sm transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAsset(position.symbol);
                          setActiveTab('withdraw');
                          setActiveModal('withdraw');
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Borrow Positions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Your Borrows</h3>
            <div className="text-right">
              <p className="text-sm text-gray-400">Total Borrowed</p>
              <p className="text-lg font-bold text-white">$8,101</p>
            </div>
          </div>

          {/* Health Factor */}
          <div className="bg-gray-800/30 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white font-medium">Health Factor</span>
              <span className={`font-bold ${getHealthFactorColor(healthFactor)}`}>
                {healthFactor.toFixed(2)}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
              <div
                className={`h-2 rounded-full ${getHealthFactorBg(healthFactor)}`}
                style={{ width: `${Math.min((healthFactor / 3) * 100, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>Liquidation Risk</span>
              <span>Safe</span>
            </div>
          </div>

          {/* Borrow Limit */}
          <div className="bg-gray-800/30 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white font-medium">Borrow Limit</span>
              <span className="text-white">
                ${borrowLimitUsed.toLocaleString()} / ${borrowLimit.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                style={{ width: `${borrowLimitPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>{borrowLimitPercentage.toFixed(1)}% used</span>
              <span>${(borrowLimit - borrowLimitUsed).toLocaleString()} available</span>
            </div>
          </div>

          <div className="space-y-4">
            {userBorrows.map((position, index) => {
              const market = markets.find(m => m.symbol === position.symbol);
              return (
                <motion.div
                  key={position.symbol}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-xl">{market?.logo}</div>
                      <div>
                        <p className="text-white font-medium">{position.symbol}</p>
                        <p className="text-red-400 text-sm">{position.apy}% APY</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium">
                        {position.borrowed.toLocaleString()} {position.symbol}
                      </p>
                      <p className="text-gray-400 text-sm">${position.value.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => {
                        setSelectedAsset(position.symbol);
                        setActiveTab('borrow');
                        setActiveModal('borrow');
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedAsset(position.symbol);
                        setActiveTab('repay');
                        setActiveModal('repay');
                      }}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* lending/Withdraw Modal */}
      <Modal
        isOpen={activeModal === 'lending' || activeModal === 'withdraw'}
        onClose={() => setActiveModal(null)}
        title={`${activeModal === 'lending' ? 'lending' : 'Withdraw'} ${selectedAsset}`}
      >
        <div className="space-y-4">
          <div className="flex space-x-1 mb-4">
            <button
              onClick={() =>
                setActiveTab('lending')
                // console.log("clicked")
              }

              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'lending'
                  ? 'bg-success text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
              Lending
            </button>
            <button
              onClick={() => setActiveTab('withdraw')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'withdraw'
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
              Withdraw
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                <button className="text-primary-500 text-sm hover:text-primary-400">MAX</button>
                <span className="text-gray-400">{selectedAsset}</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              Available: {markets.find(m => m.symbol === selectedAsset)?.liquidity} {selectedAsset}
            </p>
          </div>

          {activeTab === 'lending' && (
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">Use as collateral</h4>
                <p className="text-gray-400 text-sm">Enable to borrow against this asset</p>
              </div>
              <button
                onClick={() =>
                  setUseAsCollateral(!useAsCollateral)
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${useAsCollateral ? 'bg-success' : 'bg-gray-600'
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useAsCollateral ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
            </div>
          )}

          <div className="bg-gray-800/30 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-300">Lending APY</span>
              <span className="text-success font-medium">
                {markets.find(m => m.symbol === selectedAsset)?.supplyAPY.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Health Factor</span>
              <span className={`font-medium ${getHealthFactorColor(healthFactor)}`}>
                {healthFactor.toFixed(2)} → {(healthFactor + 0.1).toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={async () => {
              const amt = parseFloat(amount);
              if (activeTab === 'lending') {
                if (!Number.isFinite(amt) || amt <= 0) {
                  alert('❌ Enter a valid amount greater than 0');
                  return;
                }
                try {
                  await lend(amt);
                  setActiveModal(null);
                  setAmount(''); // reset field
                } catch (e) {
                  console.error('Lend failed:', e);
                }
              } else {
                alert('Withdraw logic not implemented yet');
              }
            }}

            className="w-full bg-gradient-to-r from-success to-emerald-600 hover:from-success/80 hover:to-emerald-700 text-white py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105">
            {activeTab === 'lending' ? 'lending' : 'Withdraw'} {selectedAsset}

          </button>
        </div>
      </Modal>

      {/* Borrow/Repay Modal */}
      <Modal
        isOpen={activeModal === 'borrow' || activeModal === 'repay'}
        onClose={() => setActiveModal(null)}
        title={`${activeModal === 'borrow' ? 'Borrow' : 'Repay'} ${selectedAsset}`}
      >
        <div className="space-y-4">
          <div className="flex space-x-1 mb-4">
            <button
              onClick={() => setActiveTab('borrow')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'borrow'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
              Borrow
            </button>
            <button
              onClick={() => setActiveTab('repay')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'repay'
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
              Repay
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                <button className="text-primary-500 text-sm hover:text-primary-400">MAX</button>
                <span className="text-gray-400">{selectedAsset}</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              {activeTab === 'borrow' ? 'Available to borrow' : 'Borrowed'}:
              {activeTab === 'borrow' ? ' $6,425' : ` ${userBorrows.find(b => b.symbol === selectedAsset)?.borrowed || 0} ${selectedAsset}`}
            </p>
          </div>

          <div className="bg-gray-800/30 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-300">Borrow APY</span>
              <span className="text-red-400 font-medium">
                {markets.find(m => m.symbol === selectedAsset)?.borrowAPY.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Health Factor After</span>
              <span className={`font-medium ${getHealthFactorColor(1.85)}`}>
                {healthFactor.toFixed(2)} → 1.85
              </span>
            </div>
          </div>

          {activeTab === 'borrow' && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
                <span className="text-yellow-400 font-medium">Risk Warning</span>
              </div>
              <p className="text-yellow-300 text-sm mt-2">
                Monitor your health factor to avoid liquidation. Keep it above 1.0 at all times.
              </p>
            </div>
          )}

          <button
            onClick={async () => {
              const amt = parseFloat(amount);
              if (!Number.isFinite(amt) || amt <= 0) {
                alert('❌ Enter a valid amount greater than 0');
                return;
              }

              if (activeTab === 'borrow') {
                try {
                await borrow(parseFloat(amount));
                  setActiveModal(null);
                  setAmount('');
                } catch (e) {
                  console.error('❌ Borrow failed:', e);
                }
              } else {
                alert('Repay logic not implemented yet');
              }
            }}
            className={`w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 ${activeTab === 'borrow'
                ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white'
                : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white'
              }`}
          >
            {activeTab === 'borrow' ? 'Borrow' : 'Repay'} {selectedAsset}
          </button>

        </div>
      </Modal>
    </div>
  );
};

export default Lending;

