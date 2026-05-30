const { redisClient } = require('../config/redis');

const CACHE_TTL = 3600; // 1 jam dalam detik

// Mendapatkan data dari cache
const getCache = async (key) => {
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
};

// Menyimpan data ke cache
const setCache = async (key, data, ttl = CACHE_TTL) => {
  await redisClient.setEx(key, ttl, JSON.stringify(data));
};

// Menghapus cache berdasarkan pola key (gunakan pattern like 'company:*')
const deleteCachePattern = async (pattern) => {
  const keys = await redisClient.keys(pattern);
  if (keys.length > 0) {
    await redisClient.del(keys);
  }
};

// Menghapus satu key
const deleteCache = async (key) => {
  await redisClient.del(key);
};

module.exports = { getCache, setCache, deleteCachePattern, deleteCache };