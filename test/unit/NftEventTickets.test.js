const { assert } = require("chai")
const { network, deployments, ethers } = require("hardhat")
const { developmentChains } = require("../../helper-hardhat-config")

!developmentChains.includes(network.name)
    ? describe.skip
    : describe("NftEventTickets.test Unit Tests", () => {
          let nftEventTickets, deployer
          beforeEach(async () => {
              //   console.log(ethers)
              const accounts = await ethers.getSigners()
              deployer = accounts[0]
              await deployments.fixture(["all"])
              nftEventTickets = await ethers.getContract("NftEventTickets", deployer)
          })

          describe("Constructor", () => {
              it("Set prices correctly", async () => {
                  const expectedPrices = [
                      ethers.utils.parseEther("0.1"),
                      ethers.utils.parseEther("0.5"),
                      ethers.utils.parseEther("1"),
                  ]
                  for (let i = 0; i < expectedPrices.length; i++) {
                      const price = await nftEventTickets.getPrice(i)
                      assert.equal(
                          price.toString(),
                          expectedPrices[i].toString(),
                          "Prices are not as expected"
                      )
                  }
              })

              it("Set supply correctly", async () => {
                  const expectedSupply = [800, 200, 50]
                  for (let i = 0; i < expectedSupply.length; i++) {
                      const supply = await nftEventTickets.getSupply(i)
                      assert.equal(
                          supply.toString(),
                          expectedSupply[i].toString(),
                          "Supply are not as expected"
                      )
                  }
              })

              it("Set name correctly", async () => {
                  const expectedNames = []
                  for (let i = 0; i < expectedNames.length; i++) {
                      const name = await nftEventTickets.getTicketName(i)
                      assert.equal(name, expectedNames[i], "Name is not as expected")
                  }
              })
          })
      })
