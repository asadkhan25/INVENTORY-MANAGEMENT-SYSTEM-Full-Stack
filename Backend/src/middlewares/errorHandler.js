import logger from '../config/logger.js';

export const errorHandler = (err, req, res, next) => {
  const startTime =  Date.now()
  console.log("Function ErrorHandler start Time",startTime)   
  logger.error(err.stack);
  res.status(500).json({ error: err.message || 'Server Error' });
  const endTime =  Date.now()
  console.log("Function ErrorHandler End Time",endTime)
  console.log("Function ErrorHandler Total Time Taken",endTime - startTime) 
};
