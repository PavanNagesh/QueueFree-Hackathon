require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const MONAD_RPC_URL = process.env.MONAD_RPC_URL || "";

module.exports = {
  solidity: "0.8.24",
  networks: {
    monadTestnet: {
      url: MONAD_RPC_URL,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
};
