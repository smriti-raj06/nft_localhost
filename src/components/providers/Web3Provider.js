import { createContext, useEffect, useState } from 'react'
import Web3Modal from 'web3modal'
import { ethers } from 'ethers'
import NFT from '../../../artifacts/contracts/NFT.sol/NFT.json'
import Market from '../../../artifacts/contracts/Marketplace.sol/Marketplace.json'

const contextDefaultValues = {
  account: '',
  network: 'LOCALHOST',
  balance: 0,
  connectWallet: () => {},
  marketplaceContract: null,
  nftContract: null,
  isReady: false,
  hasWeb3: false,
}

export const Web3Context = createContext(contextDefaultValues)

export default function Web3Provider({ children }) {
  const [hasWeb3, setHasWeb3] = useState(true)
  const [account, setAccount] = useState('')
  const [network, setNetwork] = useState('LOCALHOST')
  const [balance, setBalance] = useState(0)
  const [marketplaceContract, setMarketplaceContract] = useState(null)
  const [nftContract, setNFTContract] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    initializeWeb3()
  }, [])

  async function initializeWeb3WithoutSigner() {
    const provider = new ethers.providers.JsonRpcProvider('http://127.0.0.1:8545') // localhost RPC
    //setHasWeb3(false)
    await getAndSetWeb3ContextWithoutSigner(provider)
  }

  async function initializeWeb3() {
    try {
      if (!window.ethereum) {
        await initializeWeb3WithoutSigner()
        return
      }

      const web3Modal = new Web3Modal()
      const connection = await web3Modal.connect()
      setHasWeb3(true)
      const provider = new ethers.providers.Web3Provider(connection, 'any')
      await getAndSetWeb3ContextWithSigner(provider)

      connection.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) getAndSetAccountAndBalance(provider, accounts[0])
      })

      connection.on('chainChanged', initializeWeb3)
    } catch (error) {
      console.log('Web3 initialization error:', error)
      await initializeWeb3WithoutSigner()
    }
  }

  async function getAndSetWeb3ContextWithSigner(provider) {
    console.log("with ");
    setIsReady(false)
    const signer = provider.getSigner()
    const signerAddress = await signer.getAddress()
    await getAndSetAccountAndBalance(provider, signerAddress)
    const networkName = await getAndSetNetwork(provider)
    const success = await setupContracts(signer, networkName)
    console.log(success);
    setIsReady(success)
  }

  async function getAndSetWeb3ContextWithoutSigner(provider) {
    console.log("without ");
    setIsReady(false)
    const networkName = await getAndSetNetwork(provider)
    const success = await setupContracts(provider, networkName)
    setIsReady(success)
  }

  async function getAndSetAccountAndBalance(provider, address) {
    setAccount(address)
    const balanceWei = await provider.getBalance(address)
    setBalance(ethers.utils.formatEther(balanceWei))
  }

  async function getAndSetNetwork(provider) {
    const { chainId } = await provider.getNetwork()
    let networkName

    switch (chainId) {
      case 80001:
        networkName = 'MUMBAI'
        break
      case 80002:
        networkName = 'AMOY'
        break
      case 11155111:
        networkName = 'SEPOLIA'
        break
      case 1337:
        networkName = 'LOCALHOST'
        break
      default:
        networkName = 'UNKNOWN'
    }

    setNetwork(networkName)
    return networkName
  }

  async function setupContracts(signerOrProvider, networkName) {
    console.log('networkName: ',networkName);
    if (!networkName) return false

    let marketplaceAddress, nftAddress

    switch (networkName) {
      case 'MUMBAI':
        marketplaceAddress = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS_MUMBAI
        nftAddress = process.env.NEXT_PUBLIC_NFT_ADDRESS_MUMBAI
        break
      case 'AMOY':
        marketplaceAddress = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS_AMOY
        nftAddress = process.env.NEXT_PUBLIC_NFT_ADDRESS_AMOY
        break
      case 'SEPOLIA':
        marketplaceAddress = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS_SEPOLIA
        nftAddress = process.env.NEXT_PUBLIC_NFT_ADDRESS_SEPOLIA
        break
      case 'LOCALHOST':
        marketplaceAddress = process.env.MARKETPLACE_CONTRACT_ADDRESS_LOCALHOST
        nftAddress = process.env.NFT_CONTRACT_ADDRESS_LOCALHOST
        break
      default:
        return false
    }

    console.log(marketplaceAddress);
    console.log(nftAddress);
    if (!marketplaceAddress || !nftAddress) return false

    setMarketplaceContract(new ethers.Contract(marketplaceAddress, Market.abi, signerOrProvider))
    setNFTContract(new ethers.Contract(nftAddress, NFT.abi, signerOrProvider))
    return true
  }

  return (
    <Web3Context.Provider
      value={{
        account,
        network,
        balance,
        marketplaceContract,
        nftContract,
        isReady,
        initializeWeb3,
        hasWeb3,
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}
