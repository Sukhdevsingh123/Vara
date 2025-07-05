import { useEffect, useState } from 'react';
import { GearApi } from '@gear-js/api';
import { SailsProgram } from '../contracts/lending/lib';
import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
import { decodeAddress } from '@polkadot/util-crypto';
import { u8aToHex } from '@polkadot/util';

const PROGRAM_ID = '0x0a2d887c3c27d11784e55c777a789bd4a38379480af5b6d180a7629849922ded';
const NODE_ENDPOINT = 'wss://testnet.vara.network';

export const useLending = () => {
  const [account, setAccount] = useState<any>(null);
  const [program, setProgram] = useState<any>(null);
  const [txStatus, setTxStatus] = useState('');
  const [userInfo, setUserInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Connect Wallet
  const connectWallet = async () => {
    const extensions = await web3Enable('vara-app');
    if (!extensions.length) {
      alert('❌ Polkadot.js extension not found');
      return;
    }
    const accounts = await web3Accounts();
    if (accounts.length > 0) setAccount(accounts[0]);
  };

  // Load Contract
  useEffect(() => {
    const init = async () => {
      const api = await GearApi.create({ providerAddress: NODE_ENDPOINT });
      const programInstance = new SailsProgram(api, PROGRAM_ID);
      setProgram(programInstance);
      setLoading(false);
    };
    init();
  }, []);

  // Lend Function
  const lend = async (amount: number) => {
    if (!account || !program) return alert('❌ Wallet or contract not ready');

    const value = BigInt(Math.floor(amount * 1e12));
    const injector = await web3FromSource(account.meta.source);

    try {
      const tx = program.lendingService.lend();
      tx.withAccount(account.address, { signer: injector.signer });
      tx.withValue(value);
      await tx.calculateGas(true, 10);
      const { msgId, blockHash, response, isFinalized } = await tx.signAndSend();

      setTxStatus(`✅ Tx sent: ${msgId}`);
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
  };

  // Fetch User Info
  const fetchUserInfo = async () => {
    if (!account || !program) return alert('❌ Wallet or contract not ready');
    try {
      const actorId = u8aToHex(decodeAddress(account.address));
      const result = await program.lendingService.getUserInfo(actorId);
      setUserInfo(result);
    } catch (err) {
      console.error('❌ Fetch user info failed:', err);
      alert('❌ Could not fetch user info');
    }
  };

  return {
    account,
    connectWallet,
    program,
    loading,
    txStatus,
    userInfo,
    lend,
    fetchUserInfo,
  };
};
