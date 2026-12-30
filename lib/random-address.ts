const VOWELS = 'aeiou';
const CONSONANTS = 'bcdfghjklmnpqrstvwxyz';

const pick = (set: string) => {
  const [value] = crypto.getRandomValues(new Uint32Array(1));
  return set[value % set.length];
};

export const randomLocalPart = () => {
  let name = '';
  for (let i = 0; i < 10; i++) name += pick(i % 2 ? VOWELS : CONSONANTS);
  for (let i = 0; i < 3; i++) name += pick('0123456789');
  return name;
};
