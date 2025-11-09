import { View } from '@warpcast/onchainkit/frame';
import { ethers } from 'ethers';

const TOKEN_ADDRESS = '0x17d2547bfad47e184a4de508363c86db6ee84071'.toLowerCase(); // REPLACE WITH YOUR TOKEN ADDRESS
const NET_ADDRESS = '0x00000000B24D62781dB359b07880a105cD0b64e6';
const BASE_RPC = 'https://mainnet.base.org';

export default async function Frame() {
  // Fetch latest Fantasy story snippet
  let story = "The story begins...";
  try {
    const provider = new ethers.JsonRpcProvider(BASE_RPC);
    const netAbi = [
      'function getTotalMessagesForAppTopicCount(address app, string calldata topic) view returns (uint256)',
      'function getMessagesInRangeForAppTopic(uint256 start, uint256 end, address app, string calldata topic) view returns ((address sender, string text, uint256 timestamp)[])'
    ];
    const net = new ethers.Contract(NET_ADDRESS, netAbi, provider);
    const topic = `story:fantasy:${TOKEN_ADDRESS}`;
    const count = await net.getTotalMessagesForAppTopicCount('0x0000000000000000000000000000000000000000', topic);
    if (count > 0n) {
      const msgs = await net.getMessagesInRangeForAppTopic(
        Math.max(0, Number(count) - 3),
        Number(count),
        '0x0000000000000000000000000000000000000000',
        topic
      );
      story = msgs.slice(-3).map((m: any) => m.text).join(' ');
    }
  } catch (e) {
    console.error('Story fetch error:', e);
  }

  // Button action: Submit proposal via transaction
  async function writeLine(input: { inputText: string }) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send('eth_requestAccounts', []);
    const signer = provider.getSigner();
    const net = new ethers.Contract(NET_ADDRESS, [
      'function sendMessage(string calldata text, string calldata topic, bytes calldata data) external'
    ], signer);
    const proposeText = input.inputText || "A new chapter unfolds...";
    const tx = await net.sendMessage(proposeText, `proposal:fantasy:${TOKEN_ADDRESS}`, '0x');
    return { tx };
  }

  return (
    <View
      image={{ src: '/book-cover.png' }} // Upload a simple book image to /public if needed
      actionText="Write Your Line"
      inputText="Enter your story line..."
      onAction={writeLine}
    >
      <h1>The NetBook: Fantasy Realm</h1>
      <p style={{ fontSize: '18px', lineHeight: '1.4', maxWidth: '400px' }}>{story}</p>
      <p style={{ fontSize: '14px', opacity: 0.8 }}>Upvote $NETBOOK to join the tale! <a href={`https://netprotocol.app/app/token/base/${TOKEN_ADDRESS}`} style={{ color: '#00ff9d' }}>Full Book</a></p>
    </View>
  );
}
