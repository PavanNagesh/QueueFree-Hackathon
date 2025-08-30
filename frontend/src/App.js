import React, { useState, useEffect } from "react";
import { ethers } from "ethers"; // ethers v6 import
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./config"; // Ensure correct path to your config

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [amount, setAmount] = useState("");
  const [requests, setRequests] = useState([]);
  const [txId, setTxId] = useState("");

  // Connect wallet
  async function connectWallet() {
    if (window.ethereum) {
      try {
        // Request account access
        await window.ethereum.request({ method: "eth_requestAccounts" });

        // Create a new provider using the browser's MetaMask
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        setAccount(await signer.getAddress());

        // Initialize the contract
        const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        setContract(contractInstance); // Set the contract instance

        // Optionally log the connected account
        console.log("Connected account:", await signer.getAddress());
      } catch (error) {
        console.error("User denied account access or MetaMask is not available:", error);
        alert("Please connect MetaMask to continue.");
      }
    } else {
      alert("MetaMask is not installed. Please install MetaMask to continue.");
    }
  }

  // Create new request
  async function createRequest() {
    if (contract && amount) {
      try {
        const amountBigNumber = ethers.parseUnits(amount, 18); // ethers v6 way to create BigNumber
        console.log("Creating request with amount:", amountBigNumber.toString());

        const tx = await contract.createRequest(amountBigNumber);
        console.log("Transaction sent:", tx.hash);

        // Display the transaction hash and provide a link to check it
        alert(`Transaction sent! Hash: ${tx.hash}`);
        
        await tx.wait();
        console.log("Transaction confirmed!");
        setAmount("");
        fetchRequests();
      } catch (err) {
        console.error("Error creating request:", err);
        alert("Error: " + err.message);
      }
    }
  }

  // Complete a request
  async function completeRequest() {
    if (contract && txId !== "") {
      try {
        const tx = await contract.completeRequest(txId);
        await tx.wait();
        setTxId("");
        fetchRequests();
      } catch (err) {
        console.error("Error completing request:", err);
      }
    }
  }

  // Fetch all requests
  async function fetchRequests() {
    if (contract) {
      try {
        const total = await contract.nextTxId();
        const totalNumber = total.toNumber(); // Handling BigNumber
        const all = [];
        for (let i = 0; i < totalNumber; i++) {
          const req = await contract.getRequest(i);
          all.push({
            id: i,
            user: req[0],
            amount: ethers.formatUnits(req[1], 18), // Converting from BigNumber to string
            completed: req[2],
            timestamp: new Date(Number(req[3]) * 1000).toLocaleString()
          });
        }
        setRequests(all.reverse());
      } catch (err) {
        console.error("Error fetching requests:", err);
      }
    }
  }

  useEffect(() => {
    if (contract) fetchRequests();
  }, [contract]);

  return (
    <div className="app-container">
      <h1 className="title">QueueFree dApp</h1>

      {!account ? (
        <button onClick={connectWallet} className="button connect-wallet-btn">
          Connect Wallet
        </button>
      ) : (
        <p className="account-info">
          Connected:{" "}
          <span className="account-address">
            {account.slice(0, 6)}...{account.slice(-4)}
          </span>
        </p>
      )}

      <div className="request-creation">
        <h2>Create Request</h2>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="input"
        />
        <button onClick={createRequest} className="button create-request-btn">
          Submit
        </button>
      </div>

      <div className="request-completion">
        <h2>Complete Request</h2>
        <input
          type="number"
          placeholder="Request ID"
          value={txId}
          onChange={(e) => setTxId(e.target.value)}
          className="input"
        />
        <button onClick={completeRequest} className="button complete-request-btn">
          Complete
        </button>
      </div>

      <div className="requests-table">
        <h2>All Requests</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.user.slice(0, 6)}...{r.user.slice(-4)}</td>
                <td>{r.amount}</td>
                <td>{r.completed ? "✅ Done" : "⏳ Pending"}</td>
                <td>{r.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
