export const PORT = 3000
export const URL = `https://tscwebsite-2.onrender.com`

export function validateEmail(email: any) {
  var re = /\S+@\S+\.\S+/;
  return re.test(email);
}
