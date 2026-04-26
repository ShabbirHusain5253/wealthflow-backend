const Asset = require('../models/asset.model');
const Liability = require('../models/liability.model');
const NetWorthSnapshot = require('../models/networth-snapshot.model');

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomIntBetween(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

function toMoney(value) {
  return Number(value.toFixed(2));
}

async function seedUserFinancialData(userId) {
  const [existingAsset, existingNetWorth] = await Promise.all([
    Asset.exists({ userId }),
    NetWorthSnapshot.exists({ userId })
  ]);

  if (existingAsset || existingNetWorth) {
    return;
  }

  let assetsAmount = randomBetween(30000, 70000);
  let liabilityAmount = randomBetween(5000, 20000);
  let stepsUntilDip = randomIntBetween(6, 8);

  const assets = [];
  const liabilities = [];
  const netWorthSnapshots = [];

  for (let i = 52; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i * 7);

    const assetGrowthRate = randomBetween(0.01, 0.05);
    assetsAmount *= 1 + assetGrowthRate;

    if (stepsUntilDip === 0) {
      assetsAmount *= 1 - randomBetween(0.02, 0.04);
      stepsUntilDip = randomIntBetween(6, 8);
    } else {
      stepsUntilDip -= 1;
    }

    const liabilityDirection = Math.random() > 0.5 ? 1 : -1;
    const liabilityChangeRate = randomBetween(0.01, 0.03) * liabilityDirection;
    liabilityAmount = Math.max(0, liabilityAmount * (1 + liabilityChangeRate));

    const roundedAssets = toMoney(assetsAmount);
    const roundedLiabilities = toMoney(liabilityAmount);
    const netWorth = toMoney(roundedAssets - roundedLiabilities);

    assets.push({
      userId,
      name: 'Total Assets Snapshot',
      amount: roundedAssets,
      createdAt: date,
      updatedAt: date
    });

    liabilities.push({
      userId,
      name: 'Total Liabilities Snapshot',
      amount: roundedLiabilities,
      createdAt: date,
      updatedAt: date
    });

    netWorthSnapshots.push({
      userId,
      netWorth,
      date,
      createdAt: date,
      updatedAt: date
    });
  }

  await Promise.all([
    Asset.insertMany(assets),
    Liability.insertMany(liabilities),
    NetWorthSnapshot.insertMany(netWorthSnapshots)
  ]);
}

module.exports = {
  seedUserFinancialData,
  randomBetween
};
