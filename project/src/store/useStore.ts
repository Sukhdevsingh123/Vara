
import { create } from 'zustand';
import { GearApi } from '@gear-js/api';
import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
import { u8aToHex } from '@polkadot/util';
import { decodeAddress } from '@polkadot/util-crypto';
import { SailsProgram } from '../contracts/lending/lib';

const PROGRAM_ID = '0x0a2d887c3c27d11784e55c777a789bd4a38379480af5b6d180a7629849922ded';
const NODE_ENDPOINT = 'wss://testnet.vara.network';

type StoreState = {
  // Theme / UI
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;

  selectedNetwork: string;
  setSelectedNetwork: (network: string) => void;

  pendingTransactions: any[];
  setPendingTransactions: (txs: any[]) => void;

  // Wallet & Contract
  isWalletConnected: boolean;
  walletAddress: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;

  program: SailsProgram | null;
  loading: boolean;

  txStatus: string;
  userInfo: any;

  lend: (amount: number) => Promise<void>;
  fetchUserInfo: () => Promise<void>;
};

export const useStore = create<StoreState>((set, get) => ({
  // Theme / UI
  theme: 'dark',
  setTheme: (theme) => set({ theme }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  selectedNetwork: 'arbitrum',
  setSelectedNetwork: (network) => set({ selectedNetwork: network }),
  pendingTransactions: [],
  setPendingTransactions: (txs) => set({ pendingTransactions: txs }),

  // Wallet & Contract
  isWalletConnected: false,
  walletAddress: null,
  program: null,
  loading: true,
  txStatus: '',
  userInfo: null,

  connectWallet: async () => {
    const extensions = await web3Enable('vara-app');
    if (!extensions.length) {
      alert('❌ Polkadot.js extension not found');
      return;
    }
    const accounts = await web3Accounts();
    if (accounts.length > 0) {
      const address = accounts[0].address;
      set({ isWalletConnected: true, walletAddress: address });
    }
  },

  disconnectWallet: () => {
    set({
      isWalletConnected: false,
      walletAddress: null,
      userInfo: null,
      txStatus: '',
    });
  },

  lend: async (amount: number) => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) {
      alert('❌ Wallet or contract not ready');
      return;
    }

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource('polkadot-js'); // fallback signer source

    try {
      const tx = program.lendingService.lend();
      tx.withAccount(walletAddress, { signer: injector.signer });
      tx.withValue(value);
      await tx.calculateGas(true, 10);
      const { msgId, blockHash, response, isFinalized } = await tx.signAndSend();

      set({ txStatus: `✅ Tx sent: ${msgId}` });
      console.log(`✅ Tx sent. Msg ID: ${msgId}, Block: ${blockHash}`);

      const finalized = await isFinalized;
      console.log('⛓️ Finalized:', finalized);

      const result = await response();
      console.log('🎉 Lend result:', result.toHuman());

      alert('✅ Lend successful!');
    } catch (err: any) {
      console.error('❌ Lend failed:', err);
      alert('❌ Transaction failed: ' + err.message);
    }
  },

  fetchUserInfo: async () => {
    const { walletAddress, program } = get();
    if (!walletAddress || !program) {
      alert('❌ Wallet or contract not ready');
      return;
    }

    try {
      const actorId = u8aToHex(decodeAddress(walletAddress));
      const result = await program.lendingService.getUserInfo(actorId);
      set({ userInfo: result });
    } catch (err) {
      console.error('❌ Fetch user info failed:', err);
      alert('❌ Could not fetch user info');
    }
  },
}));

// Automatically load contract on first import
(async () => {
  const api = await GearApi.create({ providerAddress: NODE_ENDPOINT });
  const programInstance = new SailsProgram(api, PROGRAM_ID);
  useStore.setState({ program: programInstance, loading: false });
})();
