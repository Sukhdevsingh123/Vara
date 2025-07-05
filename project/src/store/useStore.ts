
// import { create } from 'zustand';
// import { GearApi } from '@gear-js/api';
// import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
// import { u8aToHex } from '@polkadot/util';
// import { decodeAddress } from '@polkadot/util-crypto';
// import { SailsProgram } from '../contracts/lending/lib';

// const PROGRAM_ID = '0x0a2d887c3c27d11784e55c777a789bd4a38379480af5b6d180a7629849922ded';
// const NODE_ENDPOINT = 'wss://testnet.vara.network';

// type StoreState = {
//   // Theme / UI
//   theme: 'light' | 'dark';
//   setTheme: (theme: 'light' | 'dark') => void;

//   sidebarCollapsed: boolean;
//   setSidebarCollapsed: (collapsed: boolean) => void;

//   selectedNetwork: string;
//   setSelectedNetwork: (network: string) => void;

//   pendingTransactions: any[];
//   setPendingTransactions: (txs: any[]) => void;

//   // Wallet & Contract
//   isWalletConnected: boolean;
//   walletAddress: string | null;
//   connectWallet: () => Promise<void>;
//   disconnectWallet: () => void;

//   program: SailsProgram | null;
//   loading: boolean;

//   txStatus: string;
//   userInfo: any;

//   lend: (amount: number) => Promise<void>;
//   fetchUserInfo: () => Promise<void>;
// };

// export const useStore = create<StoreState>((set, get) => ({
//   // Theme / UI
//   theme: 'dark',
//   setTheme: (theme) => set({ theme }),
//   sidebarCollapsed: false,
//   setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
//   selectedNetwork: 'arbitrum',
//   setSelectedNetwork: (network) => set({ selectedNetwork: network }),
//   pendingTransactions: [],
//   setPendingTransactions: (txs) => set({ pendingTransactions: txs }),

//   // Wallet & Contract
//   isWalletConnected: false,
//   walletAddress: null,
//   program: null,
//   loading: true,
//   txStatus: '',
//   userInfo: null,

//   connectWallet: async () => {
//     const extensions = await web3Enable('vara-app');
//     if (!extensions.length) {
//       alert('❌ Polkadot.js extension not found');
//       return;
//     }
//     const accounts = await web3Accounts();
//     if (accounts.length > 0) {
//       const address = accounts[0].address;
//       set({ isWalletConnected: true, walletAddress: address });
//     }
//   },

//   disconnectWallet: () => {
//     set({
//       isWalletConnected: false,
//       walletAddress: null,
//       userInfo: null,
//       txStatus: '',
//     });
//   },

//   lend: async (amount: number) => {
//     const { walletAddress, program } = get();
//     if (!walletAddress || !program) {
//       alert('❌ Wallet or contract not ready');
//       return;
//     }

//     const value = BigInt(Math.floor(amount * 1e12));
//     const injector = await web3FromSource('polkadot-js'); // fallback signer source

//     try {
//       const tx = program.lendingService.lend();
//       tx.withAccount(walletAddress, { signer: injector.signer });
//       tx.withValue(value);
//       await tx.calculateGas(true, 10);
//       const { msgId, blockHash, response, isFinalized } = await tx.signAndSend();

//       set({ txStatus: `✅ Tx sent: ${msgId}` });
//       console.log(`✅ Tx sent. Msg ID: ${msgId}, Block: ${blockHash}`);

//       const finalized = await isFinalized;
//       console.log('⛓️ Finalized:', finalized);

//       const result = await response();
//       console.log('🎉 Lend result:', result.toHuman());

//       alert('✅ Lend successful!');
//     } catch (err: any) {
//       console.error('❌ Lend failed:', err);
//       alert('❌ Transaction failed: ' + err.message);
//     }
//   },

//   fetchUserInfo: async () => {
//     const { walletAddress, program } = get();
//     if (!walletAddress || !program) {
//       alert('❌ Wallet or contract not ready');
//       return;
//     }

//     try {
//       const actorId = u8aToHex(decodeAddress(walletAddress));
//       const result = await program.lendingService.getUserInfo(actorId);
//       set({ userInfo: result });
//     } catch (err) {
//       console.error('❌ Fetch user info failed:', err);
//       alert('❌ Could not fetch user info');
//     }
//   },
// }));

// // Automatically load contract on first import
// (async () => {
//   const api = await GearApi.create({ providerAddress: NODE_ENDPOINT });
//   const programInstance = new SailsProgram(api, PROGRAM_ID);
//   useStore.setState({ program: programInstance, loading: false });
// })();









import { create } from 'zustand';
import { GearApi } from '@gear-js/api';
import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
import { decodeAddress } from '@polkadot/util-crypto';
import { u8aToHex } from '@polkadot/util';
import { SailsProgram } from '../contracts/lending/lib';

const PROGRAM_ID = '0x0a2d887c3c27d11784e55c777a789bd4a38379480af5b6d180a7629849922ded';
const NODE_ENDPOINT = 'wss://testnet.vara.network';

type StoreState = {
  // UI
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  selectedNetwork: string;
  pendingTransactions: any[];

  // Wallet & Contract
  isWalletConnected: boolean;
  walletAddress: string | null;
  program: SailsProgram | null;
  loading: boolean;
  txStatus: string;
  userInfo: any;

  // UI setters
  setTheme: (theme: 'light' | 'dark') => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSelectedNetwork: (network: string) => void;
  setPendingTransactions: (txs: any[]) => void;
  setTxStatus: (status: string) => void;

  // Wallet functions
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;

  // Contract functions
  lend: (amount: number) => Promise<void>;
  depositCollateral: (amount: number) => Promise<void>;
  borrow: (amount: number) => Promise<void>;
  repay: (amount: number) => Promise<void>;
  withdraw: (amount: number) => Promise<void>;
  withdrawCollateral: (amount: number) => Promise<void>;
  liquidate: (target: string) => Promise<void>;
  fetchUserInfo: () => Promise<void>;
};

export const useStore = create<StoreState>((set, get) => ({
  // UI state
  theme: 'dark',
  sidebarCollapsed: false,
  selectedNetwork: 'arbitrum',
  pendingTransactions: [],
  isWalletConnected: false,
  walletAddress: null,
  program: null,
  loading: true,
  txStatus: '',
  userInfo: null,

  setTheme: (theme) => set({ theme }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setSelectedNetwork: (network) => set({ selectedNetwork: network }),
  setPendingTransactions: (txs) => set({ pendingTransactions: txs }),
  setTxStatus: (status) => set({ txStatus: status }),

  connectWallet: async () => {
    const extensions = await web3Enable('vara-app');
    if (!extensions.length) return alert('❌ Polkadot.js extension not found');
    const accounts = await web3Accounts();
    if (accounts.length > 0) {
      set({ isWalletConnected: true, walletAddress: accounts[0].address });
    }
  },

  disconnectWallet: () => {
    set({ isWalletConnected: false, walletAddress: null, userInfo: null, txStatus: '' });
  },

  lend: async (amount) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.lend().withAccount(walletAddress, { signer: injector.signer }).withValue(value);
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Lend: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Lend successful!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Lend failed: ' + err.message);
    }
  },

  depositCollateral: async (amount) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.depositCollateral().withAccount(walletAddress, { signer: injector.signer }).withValue(value);
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Collateral deposit: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Collateral deposited!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Deposit failed: ' + err.message);
    }
  },
//borrow is not working due to contract internal problem
  borrow: async () => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.borrow().withAccount(walletAddress, { signer: injector.signer });
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Borrow: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Borrow successful!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Borrow failed: ' + err.message);
    }
  },

  repay: async (amount) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.repay().withAccount(walletAddress, { signer: injector.signer }).withValue(value);
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Repay: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Repay successful!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Repay failed: ' + err.message);
    }
  },

  withdraw: async (amount) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.withdraw(value).withAccount(walletAddress, { signer: injector.signer });
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Withdraw: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Withdraw successful!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Withdraw failed: ' + err.message);
    }
  },

  withdrawCollateral: async (amount) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.withdrawCollateral(value).withAccount(walletAddress, { signer: injector.signer });
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Withdraw Collateral: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Collateral withdrawn!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Withdraw collateral failed: ' + err.message);
    }
  },

  liquidate: async (target) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    const actorId = u8aToHex(decodeAddress(target));
    const injector = await web3FromSource('polkadot-js');
    try {
      const tx = program.lendingService.liquidate(actorId).withAccount(walletAddress, { signer: injector.signer });
      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();
      set({ txStatus: `✅ Liquidate: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Liquidation successful!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Liquidation failed: ' + err.message);
    }
  },

  fetchUserInfo: async () => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) return alert('❌ Wallet or contract not ready');
    try {
      const actorId = u8aToHex(decodeAddress(walletAddress));
      const result = await program.lendingService.getUserInfo(actorId);
      set({ userInfo: result });
    } catch (err) {
      console.error(err);
      alert('❌ Failed to fetch user info');
    }
  },
}));

// Auto-initialize program when store is imported
(async () => {
  try {
    const api = await GearApi.create({ providerAddress: NODE_ENDPOINT });
    const programInstance = new SailsProgram(api, PROGRAM_ID);
    useStore.setState({ program: programInstance, loading: false });
  } catch (err) {
    console.error('❌ Contract load failed:', err);
    useStore.setState({ loading: false });
  }
})();
