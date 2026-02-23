const {redisClient} = require("../config/redis");

const getCache = async (key) => {
  try{
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}catch(err){
  throw Error(err)
}}

const setCache = async (key, value, ttl = 300) => {
  try{
  await redisClient.set(key, JSON.stringify(value), {
    EX: ttl,
  });
}catch(err){
  throw Error(err)
}}

const deleteCache = async (key) => {
  try{
  await redisClient.del(key);
  console.log("cache data deleted...")
}catch(err){
  throw Error(err)
}}


module.exports = {
  getCache,
  setCache,
  deleteCache
};