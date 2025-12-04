import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import VotingABI from "./VotingABI.json";
import "./App.css"; // Import styles

const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS;

function App() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [contract, setContract] = useState(null);
  const [totalVotes, setTotalVotes] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!window.ethereum) {
        alert("Please install MetaMask");
        return;
      }

      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();

        if (!contractAddress) {
          console.error("❌ Contract address not found in .env");
          return;
        }

        const votingContract = new ethers.Contract(
          contractAddress,
          VotingABI.abi,
          signer
        );
        setContract(votingContract);

        const total = await votingContract.getTotalVotes();
        setTotalVotes(total.toString());

        const user = await signer.getAddress();
        const voted = await votingContract.hasVoted(user);
        setHasVoted(voted);
      } catch (err) {
        console.error("Contract initialization failed:", err);
      }
    };

    init();
  }, []);

  const connectWallet = async () => {
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      setWalletConnected(true);
    } catch (err) {
      console.error(err);
    }
  };

  const voteHandler = async () => {
    if (!contract) {
      alert("Contract not initialized");
      return;
    }

    try {
      const tx = await contract.vote();
      await tx.wait();
      alert("✅ Vote submitted!");
      setHasVoted(true);
      const total = await contract.getTotalVotes();
      setTotalVotes(total.toString());
    } catch (err) {
      console.error(err);
      alert("Voting failed: " + (err.reason || err.message));
    }
  };

  return (
    <div className="container">
      <div className="Navbar">
        <div>NirNay</div>
        <div className="Menu">
          <ul>Home</ul>
          <ul>Upcoming Events</ul>
          <ul>Host Elections</ul>
          <ul>About</ul>
          <ul>Help</ul>
        </div>

        <div>Profile</div>
      </div>
      {/* Header Section */}
      <header className="header">
        <h1>🗳 Online Blockchain Voting System</h1>
        <p>A secure and transparent way to cast your vote.</p>
      </header>

      {/* Voting Information Section */}
      <section className="voting-info">
        <h2>Voting Overview</h2>
        <p>
          <strong>Total Votes:</strong> {totalVotes}
        </p>
        {hasVoted && (
          <p className="voted-message">✅ You have already voted.</p>
        )}
      </section>

      {/* Action Section */}
      <section className="actions">
        {!walletConnected ? (
          <button className="connect-btn" onClick={connectWallet}>
            🔗 Connect MetaMask
          </button>
        ) : (
          !hasVoted && (
            <button className="vote-btn" onClick={voteHandler}>
              🗳 Cast Vote
            </button>
          )
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>🔐 Powered by Blockchain | Ensuring Fair Elections</p>
      </footer>
    </div>
  );
}

export default App;
