export const parseMessage = (data) => {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};