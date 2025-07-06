import { create } from 'zustand';
import { GearApi } from '@gear-js/api';
import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
import { decodeAddress } from '@polkadot/util-crypto';
import { u8aToHex } from '@polkadot/util';
import { SailsProgram } from '../contracts/lending/lib';
import toast from 'react-hot-toast';

const PROGRAM_ID = '0x0a2d887c3c27d11784e55c777a789bd4a38379480af5b6d180a7629849922ded';
const NODE_ENDPOINT = 'wss://testnet.vara.network';

type StoreState = {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  selectedNetwork: string;
  pendingTransactions: any[];

  isWalletConnected: boolean;
  walletAddress: string | null;
  walletSource: string | null;
  program: SailsProgram | null;
  loading: boolean;
  txStatus: string;
  userInfo: any;

  setTheme: (theme: 'light' | 'dark') => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSelectedNetwork: (network: string) => void;
  setPendingTransactions: (txs: any[]) => void;
  setTxStatus: (status: string) => void;

  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;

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
  theme: 'dark',
  sidebarCollapsed: false,
  selectedNetwork: 'arbitrum',
  pendingTransactions: [],
  isWalletConnected: false,
  walletAddress: null,
  walletSource: null,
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
    if (!extensions.length) return alert('❌ No Polkadot wallet extension found');

    const accounts = await web3Accounts();
    if (!accounts.length) return alert('❌ No accounts found in extension');

    const address = accounts[0].address;
    const source = accounts[0].meta.source;

    set({ isWalletConnected: true, walletAddress: address, walletSource: source });
  },

  disconnectWallet: () => {
    set({
      isWalletConnected: false,
      walletAddress: null,
      walletSource: null,
      userInfo: null,
      txStatus: '',
    });
  },

  lend: async (amount) => {
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) {
      toast.error('❌ Wallet or contract not ready');
      return;
    }

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.lend()
        .withAccount(walletAddress, { signer: injector.signer })
        .withValue(value);

      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();

      const pendingToast = toast.loading(`Sending Lend Tx: ${msgId.slice(0, 6)}...`);

      set({ txStatus: `Lend Tx: ${msgId}` });
      console.log(`Transaction sent: ${msgId}`);

      await isFinalized;
      const result = await response();

      if (result) {
        console.log('🎉 Lend result:', (result as any).toHuman());
        toast.success('✅ Lend transaction finalized!');
      } else {
        console.warn('⚠️ Lend result was null');
        toast('✅ Lend finalized, but no result returned.');
      }

      toast.dismiss(pendingToast);
    } catch (err: any) {
      console.error('❌ Lend failed:', err);
      toast.dismiss();
      toast.error(`❌ Lend failed: ${err.message}`);
    }
  }
  ,

  depositCollateral: async (amount) => {
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) return alert('❌ Wallet or contract not ready');

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.depositCollateral()
        .withAccount(walletAddress, { signer: injector.signer })
        .withValue(value);

      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();

      set({ txStatus: `✅ Collateral Deposit: ${msgId}` });
      await isFinalized;
      const result = await response();
      alert('✅ Collateral deposited!');
    } catch (err: any) {
      console.error(err);
      alert('❌ Deposit failed: ' + err.message);
    }
  },

  borrow: async (amount) => {
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) {
      toast.error('❌ Wallet or contract not ready');
      return;
    }

    const value = BigInt(Math.floor(amount * 1e12)); // Convert to correct decimal
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.borrow()
        .withAccount(walletAddress, { signer: injector.signer })
        .withValue(value); // If borrow needs value sent

      await tx.calculateGas(true, 10);
      const { msgId, response, isFinalized } = await tx.signAndSend();

      const pendingToast = toast.loading(`Sending Borrow Tx: ${msgId.slice(0, 6)}...`);

      set({ txStatus: `Borrow Tx: ${msgId}` });
      console.log(`📤 Transaction sent: ${msgId}`);

      await isFinalized;
      const result = await response();

      if (result) {
        console.log('🎉 Borrow result:', (result as any).toHuman());
        toast.success('✅ Borrow transaction finalized!');
      } else {
        console.warn('⚠️ Borrow result was null');
        toast('✅ Borrow finalized, but no result returned.');
      }

      toast.dismiss(pendingToast);
    } catch (err: any) {
      console.error('❌ Borrow failed:', err);
      toast.dismiss();
      toast.error(`❌ Borrow failed: ${err.message}`);
    }
  }
  ,

  repay: async (amount) => {
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) return alert('❌ Wallet or contract not ready');

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.repay()
        .withAccount(walletAddress, { signer: injector.signer })
        .withValue(value);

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
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) return alert('❌ Wallet or contract not ready');

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.withdraw(value)
        .withAccount(walletAddress, { signer: injector.signer });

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
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) return alert('❌ Wallet or contract not ready');

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.withdrawCollateral(value)
        .withAccount(walletAddress, { signer: injector.signer });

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
    const { walletAddress, walletSource, program } = get();
    if (!walletAddress || !walletSource || !program) return alert('❌ Wallet or contract not ready');

    const actorId = u8aToHex(decodeAddress(target));
    const injector = await web3FromSource(walletSource);

    try {
      const tx = program.lendingService.liquidate(actorId)
        .withAccount(walletAddress, { signer: injector.signer });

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

// Auto-initialize contract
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
