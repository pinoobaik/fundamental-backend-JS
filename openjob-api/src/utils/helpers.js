const convertIdsToString = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  const newObj = { ...obj };
  if (newObj.id) newObj.id = newObj.id.toString();
  if (newObj.company_id) newObj.company_id = newObj.company_id.toString();
  if (newObj.category_id) newObj.category_id = newObj.category_id.toString();
  if (newObj.user_id) newObj.user_id = newObj.user_id.toString();
  if (newObj.job_id) newObj.job_id = newObj.job_id.toString();
  if (newObj.token) newObj.token = newObj.token?.toString(); // optional
  return newObj;
};

// Konversi array objek
const convertArrayIdsToString = (arr) => arr.map(item => convertIdsToString(item));

// Validasi apakah ID berupa angka positif (menghindari error PostgreSQL)
const isValidId = (id) => {
  return id && /^\d+$/.test(id.toString());
};

module.exports = { convertIdsToString, convertArrayIdsToString, isValidId };